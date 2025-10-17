"use strict";

import Game from './game.js';
import Hand from './hand.js';
import Dealer from './dealer.js';
import Buttons from './buttons.js';
import Bankroll from './bankroll.js';
import Utils from './utils.js';
import BettingBox from './bettingBox.js';
import Card from './card.js';

export default class Player {
    
    constructor(x, y, isUser) {
        this.x = x;
        this.y = y;

        this.isUser = isUser;

        this.hand = new Hand(this.x, this.y);
        this.bankroll = new Bankroll(x, y, this);
        this.bettingBox = new BettingBox(x, y - Card.height * 1.5, this);
    }

    async getAction() {
        if (this.hand.score >= 21) {
            return Game.actions.stand
        }
        if (this.isUser) {
            return await this.getUserAction();
        }
        else {
            return this.getAiAction();
        }
    }

    async getUserAction() {
        const actionTypes = this.hand.getActionTypes();
        const actionButtons = Buttons.getActionButtons(actionTypes);

        Utils.assert(actionButtons.length >= 2,
            'missing action buttons');

        Buttons.showActionButtons(actionButtons);
        
        const userAction = await new Promise(resolve => {
            for (const type of actionTypes) {
                const button = Buttons.actionButtons[type];

                button.activate = () => {
                    for (const button of actionButtons) {
                        button.activate = Utils.assert(
                            true, 'action used before assignment');
                    }
                    resolve(type); 
                }
            }
        });

        Buttons.hideActionButtons();
        return userAction;
    }

    getAiAction() {
        Utils.assert(Dealer.upCard, 'invalid up card');
        Utils.assert(Dealer.holeCard, 'invalid hole card');

        if (Dealer.upCard.rank < 7)
        {
            return this.hand.score < 13 ? 
                Game.actions.hit : Game.actions.stand;
        }
        else 
        {
            return this.hand.score < 17 ? 
                Game.actions.hit : Game.actions.stand;
        }
    }

    update() {
        this.bankroll.update();
        this.bettingBox.update();
        this.hand.update();
    };
}