"use strict";

import Game from './game.js';
import Screen from './screen.js';
import Card from './card.js';
import Storage from './storage.js';
import Dealer from './dealer.js';
import Utils from './utils.js';

const gapScaler = 0.0006;

const Shoe = {
    init() {
        this.gap = Screen.size * gapScaler;

        this.canvas = document.createElement('canvas');
        this.canvas.width = Card.width;
        this.canvas.height = (Game.numCards - 1) * this.gap + Card.height;
        this.ctx = this.canvas.getContext('2d');
        this.cacheIndex = -1;

        this.x = Screen.width - Card.width / 2 - Card.gap;
        this.y = this.canvas.height + Card.gap - Card.height / 2;

        this.cards = [];
        this.cardLayout = createCardLayout();
    },

    pullCard() {
        if (!this.cards.length) {
            Utils.assert(false, 'fuck - deal with this later');
        }
        return this.cards.shift();
    },

    async reShoe() {
        Utils.assert(this.cardLayout.length === Game.numCards,
            'invalid layout');
        Utils.assert(Dealer.hand.cards.length === Game.numCards, 
            'missing cards');

        Dealer.hand.cards.forEach(card => card.hide());

        await Promise.all(Dealer.hand.cards.map((card, i) => {
            return card.moveTo(
                this.cardLayout[i].x,
                this.cardLayout[i].y,
                0,
                Storage.collectionSpeed);
        }));
        this.cards = [...Dealer.hand.cards];
        Dealer.hand.cards = [];
    },

    isShuffleRequired() {
        const numPulled = Game.numCards - this.cards.length;
        return numPulled >= Game.numCards * Storage.deckPenetration * 0.01;
    },

    render() {
        if (this.cacheIndex != this.cards.length) {

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            for (let i = 0; i < this.cards.length; i++) {
                const y = this.canvas.height - Card.height - i * this.gap;
                this.ctx.drawImage(
                    this.cards[i].image, 0, y, Card.width, Card.height);
            }
            this.cacheIndex = this.cards.length;
        } 
        Screen.ctx.drawImage(
            this.canvas, 
            Screen.width - Card.width - Card.gap, 
            Card.gap);
    }
}

function createCardLayout() {
    const layout = [];
    for (let i = 0; i < Game.numCards; i++) {
        layout.push({ 
            x: Shoe.x,
            y: Shoe.y - i * Shoe.gap
        });
    }
    return layout;
}

export default Shoe;    