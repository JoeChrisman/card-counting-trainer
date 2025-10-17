"use strict";

import Game from './game.js';
import Screen from './screen.js';
import Hand from './hand.js';
import Shoe from './shoe.js';
import Discard from './discard.js';
import Storage from './storage.js';
import Card from './card.js';
import Utils from './utils.js';

const shuffleScalers = {
    x: 0.5,
    y: 0.5,
    radius: 0.2
};

const Dealer = {

    init() {
        this.x = Screen.width / 2;
        this.y = Card.gap + Card.height / 2;

        this.hand = new Hand(this.x, this.y);
        this.hand.cards = [];

        this.holeCard = null;
        this.upCard = null;
    },

    grabAllCards() {
        const cards = [...Discard.cards, ...Shoe.cards];
        Utils.assert(cards.length === Game.numCards, 
            'missing cards');

        this.hand.cards = cards;
        Discard.cards = [];
        Shoe.cards = [];
    },

    async shuffle() {
        const cards = this.hand.cards;
        Utils.assert(cards.length === Game.numCards, 
            'missing cards');

        cards.forEach(card => card.hide());

        // move all the cards to shuffle location
        await Promise.all(cards.map(card => {
            return card.moveTo(
                Screen.width * shuffleScalers.x, 
                Screen.height * shuffleScalers.y, 
                0, 
                Storage.collectionSpeed);
        }));

        // visually shuffle. has no effect on actual card ordering
        for (let i = 0; i < 5; i++) {
            await Promise.all(cards.map(card => {
                const pos = Utils.getRandomPointInCircle(
                    Screen.width * shuffleScalers.x, 
                    Screen.height * shuffleScalers.y, 
                    Screen.size * shuffleScalers.radius);
                return card.moveTo(
                    pos.x, pos.y,
                    Math.random() * 2 * Math.PI, 
                    Storage.collectionSpeed);
            }));
        }

        // change the card ordering in memory (real shuffle)
        for (let i = 0; i < cards.length; i++) {
            const chosen = Math.floor(
                Math.random() * Game.numCards);
            // only swap ranks and suits - to maintain rendering order
            const rankA = cards[chosen].rank;
            const suitA = cards[chosen].suit;
            cards[chosen].rank = cards[i].rank;
            cards[chosen].suit = cards[i].suit;
            cards[i].rank = rankA;
            cards[i].suit = suitA;
        }
    },

    async deal() {
        for (const player of Game.players) {
            await this.dealTo(player)
        }

        this.holeCard = await this.dealTo(this, true);

        for (const player of Game.players) {
            await this.dealTo(player);
        }

        this.upCard = await this.dealTo(this);
    },

    async dealTo(player, hideCard=false) {
        const card = Shoe.pullCard();
        Utils.assert(card, 'invalid card');

        await player.hand.putCard(card, hideCard);
        return card;
    },

    async handlePayout(player) {
        const bet = player.bettingBox.money;

        if (player.hand.isBlackjack()) {
            await player.bettingBox.receivePayout(Math.floor(bet * 3 / 2));

        } else if (player.hand.score > 21) {
            await player.bettingBox.sendAllToDealer();
            
        } else if (this.hand.score > 21) {
            await player.bettingBox.receivePayout(bet);

        }  else if (player.hand.score < this.hand.score) {
            await player.bettingBox.sendAllToDealer();
            
        } else if (player.hand.score > this.hand.score) {
            await player.bettingBox.receivePayout(bet);
        }
    },

    getAction() {
        if (this.hand.score >= 21) {
            return Game.actions.stand;

        } else if (this.hand.score === 17 && 
            this.hand.isSoft() && 
            Storage.isHitSoft17) {
            return Game.actions.hit;
        } 
        return this.hand.score < 17 ? 
            Game.actions.hit : Game.actions.stand;
    },

    update() {
        this.hand.update();
    },

    render() {
        this.hand.render();
    }
}

export default Dealer;