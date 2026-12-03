/* */
import * as userRepo from "../repositories/user.repository.js";
import argon2 from 'argon2';
export async function register(login, password, nickname, is_guest, role){
    const cleanLogin = login.trim();
    const cleanNickname = nickname.trim();

    const existingData = await userRepo.findByLoginOrNickname(cleanLogin, cleanNickname);
    if (existingData) {
        if (existingData.login === cleanLogin) {
            throw Object.assign(new Error('This login is already taken.'), { status: 409 });
        }
        if (existingData.nickname === cleanNickname) {
            throw Object.assign(new Error('This nickname is already taken.'), { status: 409 });
        }
    }
    const passwordHash = await argon2.hash(password);
    return await userRepo.register(cleanLogin, passwordHash, cleanNickname, is_guest, role);
}