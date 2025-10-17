"use strict";

import Utils from "./utils.js";

const Storage = {

    defaults: {
        numPlayers: 3,
        numDecks: 6,
        deckPenetration: 80,

        dealingSpeed: 20,
        collectionSpeed: 10,
        bettingSpeed: 15,

        startingMoney: 500,

        isHitSoft17: false,
    },

    reset() {
        for (const name in this.defaults) {
            this[name] = this.defaults[name];
        }

        this.write();
    },

    read() {
        if (localStorage.getItem('isValid') !== 'true') {
            this.reset();
            return;
        }

        for (const name in this.defaults) {
            this[name] = readFromStorage(name);
        }
    },

    write() {
        localStorage.clear();
        localStorage.setItem('isValid', 'true');
        for (const name in this.defaults) {
            writeToStorage(name);
        }
    }
}

function readFromStorage(name) {
    const str = localStorage.getItem(name);
    Utils.assert(str, 'tried to load missing storage');

    if (str === 'true' || str === 'false') {
        return str === 'true';
    }
    return Number(str);
}

function writeToStorage(name) {
    Utils.assert(Storage[name] !== undefined, 
        'tried to write invalid storage');
    localStorage.setItem(name, JSON.stringify(Storage[name]));
}

export default Storage;