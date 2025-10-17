"use strict";

import Game from './game.js';
import Screen from './screen.js'
import Card from './card.js';
import Storage from './storage.js';
import Utils from './utils.js';

function getCardScore(card) {
    Utils.assert(card, 'invalid card');
    return [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 11][card.rank];
}

export default class Hand {
    
    constructor(x, y) {
        this.defaultX = x;
        this.defaultY = y;
        this.x = x;
        this.y = y;
        this.cards = [];
        this.score = 0;
        this.numSoftAces = 0;
        this.isActionable = false;
    }

    async putCard(card, hide=false) {
        Utils.assert(card, 'invalid card');
        if (!hide) {
            card.show();
        }
        this.addCard(card);
        await card.moveTo(this.x, this.y, 0, Storage.dealingSpeed);

        this.x += Card.gap;
        this.y -= Card.gap;
        if (this.y <= Card.height / 2) {
            this.y += 2 * Card.gap;
        }
        if (this.x >= Screen.width - Card.width / 2) {
            this.x -= 2 * Card.gap;
        }
    }

    addCard(card) {
        Utils.assert(card, 'invalid card');

        if (card.rank == Card.ace) {
            this.numSoftAces++;
        }
        this.score += getCardScore(card);
        if (this.numSoftAces && this.score > 21) {
            this.score -= 10;
            this.numSoftAces--;
        }

        Utils.assert(this.numSoftAces >= 0, 'invalid aces');
        this.cards.push(card);
    }

    getActionTypes() {
        const actionTypes = [
            Game.actions.hit,
            Game.actions.stand
        ];
        if (this.cards.length == 2) {
            actionTypes.push(Game.actions.double);
            actionTypes.push(Game.actions.surrender);
            const first = getCardScore(this.cards[0]);
            const second = getCardScore(this.cards[1]);
            if (first === second) {
                actionTypes.push(Game.actions.split);
            }
        }
        return actionTypes;
    }

    isSoft() {
        return this.numSoftAces === 0;
    }

    isBlackjack() {
        Utils.assert(this.cards.length >= 2, 'invalid hand size');

        return this.cards.length == 2 && this.score == 21;
    }

    reset() {
        this.x = this.defaultX;
        this.y = this.defaultY;
        this.score = 0;
        this.cards = [];
        this.numSoftAces = 0;
        this.isActionable = false;
    }

    update() {
        this.cards.forEach(card => card.update());
    }

    render() {
        if (this.isActionable) {
            const radius = Card.width * 2;
            const light = Screen.ctx.createRadialGradient(
                this.defaultX, this.defaultY, 
                0, 
                this.defaultX, this.defaultY, 
                radius);
            light.addColorStop(0, 'rgba(255, 255, 200, 0.5)');
            light.addColorStop(1, 'rgba(255, 255, 200, 0)');

            Screen.ctx.fillStyle = light;
            Screen.ctx.beginPath();
            Screen.ctx.arc(this.defaultX, this.defaultY, radius, 0, Math.PI * 2);
            Screen.ctx.fill();
        }
        this.cards.forEach(card => card.render());
    }
}