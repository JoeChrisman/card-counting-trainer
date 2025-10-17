"use strict";

import Screen from './screen.js';
import Images from './images.js';
import Player from './player.js';
import Dealer from './dealer.js';
import Storage from './storage.js';
import Shoe from './shoe.js';
import Card from './card.js';
import Chip from './chip.js';
import Discard from './discard.js';
import Buttons from './buttons.js';
import Utils from './utils.js';

Storage.read();

const aiActionDelay = 500;
const dealerActionDelay = 800;

const Game = {
    actions: {
        stand: 0,
        hit: 1,
        double: 2,
        split: 3,
        surrender: 4,
    },

    outcomes: {
        bust: 5,
        blackjack: 6
    },

    init() {
        this.numCards = Storage.numDecks * 52;
        this.isBettingAllowed = false;

        Buttons.init();
        Dealer.init();
        Shoe.init();
        Discard.init();
        Discard.cards = createCards();
        this.players = createPlayers();

        this.allHands = [Dealer.hand].concat(
            this.players.map(player => player.hand));
    },


    update() {
        Dealer.update();
        this.players.forEach(player => player.update());
    }
};

async function run() {
    while (true) {

        if (Shoe.isShuffleRequired()) {
            Dealer.grabAllCards();
            await Dealer.shuffle();
            await Shoe.reShoe();
        }

        Game.isBettingAllowed = true;

        await Promise.all(Game.players
            .filter(player => !player.isUser)
            .map(aiPlayer => aiPlayer.bankroll.sendAiChip()
        ));

        await Buttons.awaitConfirmButton();
        Game.isBettingAllowed = false;

        await Dealer.deal();

        for (const player of Game.players) {
            player.hand.isActionable = true;
            await Utils.delay(aiActionDelay);
            while (await player.getAction() === Game.actions.hit) {
                await Dealer.dealTo(player);
                await Utils.delay(aiActionDelay);
            }
            player.hand.isActionable = false;
        }

        Dealer.hand.isActionable = true;
        await Utils.delay(dealerActionDelay);
        Dealer.holeCard.show();

        await Utils.delay(dealerActionDelay);
        while (Dealer.getAction() === Game.actions.hit) {
            await Dealer.dealTo(Dealer);
            await Utils.delay(dealerActionDelay);
        }
        Dealer.hand.isActionable = false;

        for (const player of Game.players) {
            await Dealer.handlePayout(player);
        }

        await Promise.all(Game.players
            .filter(player => !player.isUser)
            .map(aiPlayer => aiPlayer.bettingBox.sendAllToAi()
        ));
        
        await Discard.sendAllHands();
        Game.allHands.forEach(hand => hand.reset());
    }
}

function createCards() {
    const cards = [];
    for (let i = 0; i < Storage.numDecks; i++) {
        for (let rank = Card.two; rank <= Card.ace; rank++) {
            for (let suit = Card.heart; suit <= Card.spade; suit++) {
                cards.push(new Card(
                    rank, 
                    suit, 
                    0, 
                    0, 
                    true));
            }
        }
    }
    return cards;
}

function createPlayers() {
    const players = [];
    const spaceBetween = Screen.width / (Storage.numPlayers + 1);
    let x = Screen.width - spaceBetween;
    for (let i = 0; i < Storage.numPlayers; i++) {
        players.push(new Player(
            x, 
            Screen.height - Chip.size - Card.gap * 2 - Card.height / 2,
            i === Math.floor(Storage.numPlayers / 2)));
        x -= spaceBetween;
    }

    return players;
}

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      window.location.reload();
    }
});

async function waitForResources() {
    await Images.load();
    await new Promise(resolve => {
        if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => resolve());
        } else {
            resolve();
        }
    });
}

async function go() {
    await waitForResources();

    Screen.init();
    Game.init();

    Screen.animate();
    run();
}

go();

export default Game;

