import Game from './game.js';
import Screen from './screen.js';
import Card from './card.js';
import Chip from './chip.js';
import Storage from './storage.js';
import Images from './images.js';
import Utils from './utils.js';

export default class Bankroll {

    constructor(x, y, owner) {
        this.x = x;
        this.y = y;
        this.owner = owner;

        if (this.owner.isUser) {
            this.money = Storage.startingMoney;

            this.chips = this.createChips(this.money);
            
            this.attachMouseClickListener();
            this.attachMouseMoveListener();
        }
    }

    static chipValues = [
        1000,
        500,
        100,
        50,
        25,
        10,
        5,
        1
    ];

    static chipImages = [
        'chip_icon_yellow',
        'chip_icon_purple',
        'chip_icon_black',
        'chip_icon_orange',
        'chip_icon_green',
        'chip_icon_blue',
        'chip_icon_red',
        'chip_icon_white',
    ];

    async sendChip(chip) {
        const bettingBox = this.owner.bettingBox;

        if (!this.owner.isUser) {
            await this.sendAiChip(chip);
            return;
        }

        this.money -= chip.money;
        
        const limboChip = chip.pullChip();
        if (chip.numChips === 0) {
            this.removeChip(chip);
        }

        const movements = this.getAdjustmentMovements();
        movements.push(limboChip.moveTo(
            bettingBox.x, bettingBox.y, 0, Storage.bettingSpeed));

        bettingBox.addLimboChip(limboChip);
        await Promise.all(movements);
        bettingBox.removeLimboChip(limboChip);

        bettingBox.receiveChip(limboChip);
    }

    async receiveChip(chip) {
        chip.activate = async () => {
            await this.sendChip(chip);
        }

        let match = this.chips.find(c => c.money === chip.money);
        if (match) {
            await chip.moveTo(match.x, match.y, 0, Storage.bettingSpeed);
            match.numChips++;
            chip = null;
        } else {
            this.chips.push(chip);            
            await Promise.all(this.getAdjustmentMovements());
        }
    }

    removeChip(chip) {
        this.chips = this.chips.filter(c => c !== chip);
    }

    async sendAiChip() {
        await Utils.delay(Math.random() * 1000);
        const bettingBox = this.owner.bettingBox;
        const chip = this.getAiChip();

        bettingBox.addLimboChip(chip);
        await chip.moveTo(
            bettingBox.x, 
            bettingBox.y, 
            0, 
            Storage.bettingSpeed);
        bettingBox.removeLimboChip(chip);

        bettingBox.receiveChip(chip);
    }

    getAiChip() {
        const chipType = Math.floor(Math.random() * 5);
        return new Chip(
            this.x, 
            Screen.height + Chip.size, 
            Bankroll.chipValues[chipType],
            1,
            Images.cache[Bankroll.chipImages[chipType]]);
    }

    getAdjustmentMovements() {
        const layout = this.createChipLayout(this.chips.length);
        this.chips.sort((a, b) => b.money - a.money);

        const promises = []
        for (let i = 0; i < this.chips.length; i++) {
            promises.push(this.chips[i].moveTo(
                layout[i].x,
                layout[i].y,
                0,
                Storage.bettingSpeed
            ));
        }
        return promises;
    }

    createChipLayout(numChips) {
        const totalWidth = Chip.size * (numChips - 1) + 
            Card.gap * (numChips - 1);

        let x = this.x - totalWidth / 2;
        const y = this.y + Card.height / 2 + Card.gap + Chip.size / 2;

        const layout = [];
        for (let i = 0; i < numChips; i++) {
            layout.push({
                x: x + (Card.gap + Chip.size) * i,
                y: y,
            });
        }
        return layout;
    }

    createChips() {
        let money = Storage.startingMoney;
        const denominations = getDenominations(money);

        const numChips = denominations.filter(num => num !== 0).length;
        Utils.assert(numChips > 0, 'invalid number of chips');

        const layout = this.createChipLayout(numChips);
        const chips = [];

        for (let chipType = 0; chipType < denominations.length; chipType++) {
            if (denominations[chipType] === 0) {
                continue;
            }

            chips.push(new Chip(
                layout[chips.length].x,
                layout[chips.length].y,
                Bankroll.chipValues[chipType],
                denominations[chipType],
                Images.cache[Bankroll.chipImages[chipType]]
            ));
        }

        chips.forEach(chip => {
            chip.activate = async () => {
                await this.sendChip(chip);
            }
        });

        return chips;
    }

    attachMouseClickListener() {
        document.addEventListener('mousedown', async () => {
            if (!Game.isBettingAllowed) {
                return;
            }

            await Promise.all(this.chips.map(chip => chip.onMouseClick()));
        });
    }

    attachMouseMoveListener() {
        document.addEventListener('mousemove', _ => {
            if (!Game.isBettingAllowed) {
                return;
            }

            this.chips.forEach(chip => chip.onMouseMove());
        });
    }

    update() {
        if (!this.owner.isUser) {
            return;
        }
        this.chips.forEach(chip => chip.update());
    }

    render() {
        if (!this.owner.isUser) {
            return;
        }
        this.chips.forEach(chip => chip.render());
    }
}

function getDenominations(money) {
    const denominations = Array(Bankroll.chipValues.length).fill(0);

    while (Math.floor(money / 2 / Bankroll.chipValues[4]) !== 0) {
        for (let i = 0; i <= 4; i++) {
            const chipValue = Bankroll.chipValues[i];
            const numChips = Math.floor(money / 2 / chipValue);
            denominations[i] += numChips;
            money -= numChips * chipValue;
        }    
    }
    

    return denominations;
}