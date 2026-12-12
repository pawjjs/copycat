import {EventEmitter} from "node:events"
import {RoundPhase} from "../enums/roundPhase.enum.js";
import {WsEvent} from "../enums/wsEvents.enum.js";

const WORDS = ["bujnowski", "diego", "gomez"];

export class Game extends EventEmitter {
    constructor(lobbyId, players) {
        super();

        this.lobbyId = lobbyId;
        this.players = players;
        this.phase = RoundPhase.DRAWING;
        this.guessedBy = new Set();
        this.scores = new Map(players.map((p) => [p.id, 0]));

        this.word = WORDS[Math.floor(Math.random() * WORDS.length)];
        const drawer = players[Math.floor(Math.random() * players.length)];
        this.drawerId = drawer.id;

        this.#registerListeners();
    }

    #registerListeners() {
        this.on(WsEvent.GUESS, ({userId, content}) => {
           this.handleGuess(userId, content);
        });
    }

    start(){
        this.emit(WsEvent.STARTROUND, {
            lobbyId: this.lobbyId,
            phase: this.phase,
            drawerId: this.drawerId,
            wordLength: this.word.length,
        });

        this.emit(WsEvent.SECRETWORD, {
            userId: this.drawerId,
            word: this.word,
        });

    }

    handleGuess(userId, content){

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

        if (content.trim().toLowerCase() === this.word.toLowerCase()){
            this.guessedBy.add(userId);
            this.scores.set(userId, (this.scores.get(userId) ?? 0) + 100);

            this.emit(WsEvent.WORDGUESSED, {
                userId,
                scores: Object.fromEntries(this.scores),
            })
        } else {
            this.emit(WsEvent.WRONGGUESS, {
                userId,
                guess: content.trim(),
            });
        }
    }

}