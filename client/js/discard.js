"use strict";

import Game from './game.js';
import Screen from './screen.js';
import Storage from './storage.js';
import Utils from './utils.js';

const scalers = {
    radius: 0.2,
    width: 0.4,
    height: 0.4
}

const Discard = {
    init() {
        this.cards = [];

        this.canvas = document.createElement('canvas');
        this.canvas.width = Screen.size * scalers.width;
        this.canvas.height = Screen.size * scalers.height;
        this.ctx = this.canvas.getContext('2d');
        this.cacheIndex = -1;
    },

    async sendAllHands() {
        Utils.assert(Game.allHands.length >= 2, 'invalid hands');

        await Promise.all(Game.allHands.map(async hand => {
            await Promise.all(hand.cards.map(card => {
                Utils.assert(card, 'invalid card');

                card.hide();

                const pos = Utils.getRandomPointInCircle(
                    0, 
                    0, 
                    Screen.size * scalers.radius);

                return card.moveTo(
                    pos.x, 
                    pos.y, 
                    Math.random() * 2 * Math.PI, 
                    Storage.collectionSpeed);
            }));
        }));

        this.cards = this.cards.concat(
            Game.allHands.flatMap(hand => hand.cards));
    },

    render() {
        if (this.cacheIndex != this.cards.length) {
            this.ctx.clearRect(
                0, 0, this.canvas.width, this.canvas.height);
            this.cards.forEach(card => card.render(this.ctx));
            this.cacheIndex = this.cards.length;
        }
        Screen.ctx.drawImage(this.canvas, 0, 0);
    }
}

export default Discard;