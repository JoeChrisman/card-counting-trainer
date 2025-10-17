"use strict";

import Screen from './screen.js';
import Game from './game.js';
import Buttons from './buttons.js';
import Card from './card.js';
import Chip from './chip.js';
import Bankroll from './bankroll.js';
import Storage from './storage.js';
import Images from './images.js';
import Utils from './utils.js';

export default class BettingBox {

    constructor(x, y, owner) {
        this.x = x;
        this.y = y;

        this.owner = owner;
        this.money = 0;

        this.stack = [];
        this.limboChips = [];

        this.attachMouseClickListener();
        this.attachMouseMoveListener();
    }

    attachMouseMoveListener() {
        document.addEventListener('mousemove', () => {
            if (!Game.isBettingAllowed ||
                !this.owner.isUser) {
                return;
            }

            if (this.stack.length > 0) {
                this.peek().onMouseMove();
            }
        });
    }

    attachMouseClickListener() {
        document.addEventListener('mousedown', async () => {
            if (!Game.isBettingAllowed ||
                !this.owner.isUser) {
                return;
            }

            if (this.stack.length > 0) {
                const chip = this.peek();
                chip.activate = async () => {
                    await this.sendChip();
                }
                await chip.onMouseClick();
            }
        });
    }

    async sendChip() {
        Utils.assert(this.stack.length > 0, 'invalid stack size');

        const limboChip = this.peek().pullChip();
        if (this.peek().numChips === 0) {
            this.stack.pop();
            if (this.stack.length > 0) {
                this.peek().onMouseMove();
            }
        }

        this.money -= limboChip.money;

        this.addLimboChip(limboChip);
        await this.owner.bankroll.receiveChip(limboChip);
        this.removeLimboChip(limboChip);
    }

    async receiveChip(chip) {
        if (this.stack.length !== 0 &&
            this.peek().money === chip.money) {
            this.peek().numChips += chip.numChips;
            this.money += chip.numChips * chip.money;
            chip = null;
        } else {
            this.stack.push(chip);
            this.money += chip.numChips * chip.money;
        }
    }

    async sendAllTo(x, y) {
        Utils.assert(this.stack.length > 0, 'invalid stack size');

        const limboChip = this.peek();
        this.stack = [];

        this.addLimboChip(limboChip);
        await limboChip.moveTo(x, y, 0,Storage.bettingSpeed);
        this.removeLimboChip(limboChip);

        this.money = 0;
    }

    async sendAllToDealer() {
        if (this.stack.length === 0) {
            return;
        }
        await this.sendAllTo(
            Screen.width / 2, 
            -Chip.size);
    }

    async sendAllToAi() {
        if (this.stack.length === 0) {
            return;
        }
        await Utils.delay(Math.random() * 1000);
        await this.sendAllTo(
            this.owner.bankroll.x, 
            Screen.height + Chip.size)
    }

    async receivePayout(money) {
        const denominations = getPayoutDenominations(money);
        const payouts = [];

        for (let i = 0; i < denominations.length; i++) {
            const numChips = denominations[i];
            if (numChips === 0) {
                continue;
            }
            payouts.push(new Chip(
                Screen.width / 2, 
                -Chip.size, 
                Bankroll.chipValues[i],
                numChips,
                Images.cache[Bankroll.chipImages[i]]));
        }
        
        await Promise.all(payouts.map(async payout => {
            this.addLimboChip(payout);
            await payout.moveTo(this.x, this.y, 0, Storage.bettingSpeed);
            this.removeLimboChip(payout)
            this.receiveChip(payout);
        }));
    }

    addLimboChip(limboChip) {
        this.limboChips.push(limboChip);
    }

    removeLimboChip(limboChip) {
        this.limboChips = this.limboChips.filter(
            chip => chip !== limboChip);
    }

    peek() {
        Utils.assert(this.stack.length > 0, 'inavlid stack size');
        return this.stack[this.stack.length - 1];
    }

    update() {
        this.limboChips.forEach(chip => chip.update());
    }

    render() {
        if (this.stack.length === 0 && 
            this.owner.isUser && 
            Game.isBettingAllowed) {
            Screen.ctx.font = '25px Georgia';
            Screen.ctx.textAlign = 'center';
            Screen.ctx.textBaseline = 'middle';
            Screen.ctx.fillStyle = '#fcdf6c';
            Screen.ctx.fillText(
                'PLACE YOUR BETS',
                this.x, 
                this.y);

            Buttons.confirmButton.hide();    
        }

        if (this.stack.length > 0) {
            this.peek().render();

            Screen.ctx.font = '25px Impact';
            Screen.ctx.textAlign = 'center';
            Screen.ctx.textBaseline = 'middle';
            Screen.ctx.fillStyle = '#fcdf6c';
            Screen.ctx.fillText(
                `$${this.money}`, 
                this.x, 
                this.y + Chip.size / 2 + Card.gap);

            if (Game.isBettingAllowed && this.owner.isUser) {
                Buttons.confirmButton.x = this.x,
                Buttons.confirmButton.y = this.y + Chip.size + Card.gap;
                Buttons.confirmButton.show();
            }
        }
        this.limboChips.forEach(chip => chip.render());
    }
}

function getPayoutDenominations(money) {
    const denominations = Array(Bankroll.chipValues.length).fill(0);

    while (money !== 0) {
        for (let i = 0; i < Bankroll.chipValues.length; i++) {
            const chipValue = Bankroll.chipValues[i];
            const numChips = Math.floor(money / chipValue);
            denominations[i] += numChips;
            money -= chipValue * numChips;
        }
    }

    return denominations;
}