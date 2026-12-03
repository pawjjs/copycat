/* */
import * as userRepo from "../repositories/user.repository.js";
import argon2 from 'argon2';
export async function register(login, password, nickname, is_guest, role){
    const cleanLogin = login.trim();
    const cleanNickname = nickname.trim();

    const existingData = await userRepo.findByLoginOrNickname(cleanLogin, cleanNickname);
    if (existingData) {
        if (existingData.login === cleanLogin) {
            throw new Error('This login is already taken.');
        }
        if (existingData.nickname === cleanNickname) {
            throw new Error('This nickname is already taken.');
        }
    }
    const passwordHash = await argon2.hash(password);
    return await userRepo.register(login, passwordHash, nickname, is_guest, role);

}