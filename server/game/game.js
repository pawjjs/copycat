import {EventEmitter} from "node:events"
import {RoundPhase} from "../enums/roundPhase.enum.js";
import {WsEvent} from "../enums/wsEvents.enum.js";

const WORDS = ["bujnowski", "diego", "gomez"];


const ROUND_DURATION_MS = 60_000;
const SUMMARY_DURATION_MS = 5_000;

export class Game extends EventEmitter {
    constructor(lobbyId, players) {
        super();

        this.lobbyId = lobbyId;
        this.totalRounds = players.length || 2; // TODO: Options
        this.currentRound = 0;
        this.drawerId = -1;
        this.players = players;

        this.drawerQueue = new Set(
            players
                .map((p) => ({id: p.id, nickname: p.nickname}))
                .sort(() => Math.random() - 0.5),
        );
        this.phase = RoundPhase.DRAWING;
        this.guessedBy = new Set();
        this.scores = new Map(players.map((p) => [p.id, 0]));

        this.usedWords = new Set();
        this.word = WORDS[Math.floor(Math.random() * WORDS.length)];

        this.timer = null;
        this.phaseEndsAt = null;
        this.#registerListeners();
    }

    #registerListeners() {
        this.on(WsEvent.GUESS, ({userId, content}) => {
            this.handleGuess(userId, content);
        });
    }

    #queueFront(queue){
        const frontValue = queue.values().next().value;
        if(!frontValue) {
            return null;
        }

        queue.delete(frontValue);
        return frontValue;
    }

    #clearTimer() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }

    #pickWord(){
        //TODO: not use usedWords
        const chosen = WORDS[Math.floor(Math.random() * WORDS.length)];
        this.usedWords.add(chosen);
        return chosen;
    }

    start() {
        this.startNextTurn();
    }

    startNextTurn() {
        this.#clearTimer();
        this.currentRound++;

        if (this.currentRound > this.totalRounds) {
            this.endGame();
            return;
        }

        const drawer = this.#queueFront(this.drawerQueue);

        if(!drawer){
            this.endGame();
            return;
            //TODO: Eventually it should build new Queue from scratch
        }

        this.drawerId = drawer.id;
        this.phase = RoundPhase.DRAWING;
        this.guessedBy.clear();
        this.word = this.#pickWord();
        this.phaseEndsAt = Date.now() + ROUND_DURATION_MS;

        this.emit(WsEvent.STARTROUND, {
            lobbyId: this.lobbyId,
            phase: this.phase,
            drawerId: this.drawerId,
            wordLength: this.word.length,
            currentRound: this.currentRound,
            totalRounds: this.totalRounds,
            phaseEndsAt: this.phaseEndsAt,
        });

        this.emit(WsEvent.SECRETWORD, {
            userId: this.drawerId,
            word: this.word,
        });

        this.timer = setTimeout(() => {
            this.endTurn("timeout");
        }, ROUND_DURATION_MS);
    }

    endGame() {
        this.#clearTimer();
        this.phase = null;
        console.log("Game ended");
        this.emit(WsEvent.ENDGAME, {
            lobbyId: this.lobbyId,
            // TODO: summary or leaderboard,
        });
    }

    handleGuess(userId, content) {
        if (this.phase !== RoundPhase.DRAWING) {
            return;
        }

        if (userId === this.drawerId) {
            this.emit(WsEvent.ERROR, {
                userId,
                message: "You are drawing right now, you cannot guess.",
            });
            return;
        }

        if (this.guessedBy.has(userId)) {
            this.emit(WsEvent.ERROR, {
                userId,
                message: "You have already guessed the word in this round.",
            });
            return;
        }

        if (!content || typeof content !== "string") {
            return;
        }

        if (content.trim().toLowerCase() === this.word.toLowerCase()) {
            this.guessedBy.add(userId);
            this.scores.set(userId, (this.scores.get(userId) ?? 0) + 100);
            this.scores.set(this.drawerId, (this.scores.get(this.drawerId) ?? 0) + (100 / this.players.length));

            this.emit(WsEvent.WORDGUESSED, {
                userId,
                scores: Object.fromEntries(this.scores),
            })

            const totalGuessers = this.players.length - 1;
            if (this.guessedBy.size >= totalGuessers) {
                this.endTurn("allGuessed");
            }
        } else {
            this.emit(WsEvent.WRONGGUESS, {
                userId,
                guess: content.trim(),
            });
        }
    }

    endTurn(reason = WsEvent.TIMEOUT) {
        if (this.phase !== RoundPhase.DRAWING) {
            return;
        }
        this.phase = RoundPhase.ROUNDSUMMARY;
        this.#clearTimer();
        this.phaseEndsAt = Date.now() + SUMMARY_DURATION_MS;

        this.emit(WsEvent.ENDROUND, {
            lobbyId: this.lobbyId,
            reason,
            word: this.word,
            scores: Object.fromEntries(this.scores),
            nextTurnAt: this.phaseEndsAt,
        });

        this.timer = setTimeout(() => {
            this.startNextTurn();
        }, SUMMARY_DURATION_MS);
    }
}