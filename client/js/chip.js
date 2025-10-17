import Screen from './screen.js';
import Button from './button.js';
import Card from './card.js';
import Utils from './utils.js';

export default class Chip extends Button {
    constructor(x, y, money, numChips, image) {
        super(x, y, Chip.size, Chip.size, image);

        this.money = money;
        this.numChips = numChips;
        this.text = `${this.money}`;
    }

    static size =  Card.width * 0.8;

    pullChip() {
        Utils.assert(this.numChips > 0, 'invalid chip quantity');
        Utils.assert(this.text[0] === 'x', 'invalid text');
        Utils.assert(this.isHighlighted, 'invalid chip pull')

        this.numChips--;
        this.text = `x${this.numChips}`;
        return new Chip(
            this.x, 
            this.y, 
            this.money, 
            1,
            this.image);
    }

    putChip(chip) {
        Utils.assert(chip.numChips === 1, 'invalid chip quantity');

        this.numChips++;
        chip = null;
    }

    onMouseMove() {
        const wasHighlighted = this.isHighlighted;
        super.onMouseMove();

        if (!wasHighlighted && this.isHighlighted)
        {
            this.text = `x${this.numChips}`;
        }
        if (wasHighlighted && !this.isHighlighted)
        {
            this.text = `${this.money}`;
        }
    }

    async onMouseClick() {
        await super.onMouseClick();
    }

    update() {
        super.update();
    }

    render() {
        super.render();

        Screen.ctx.font = '25px Impact';
        Screen.ctx.textAlign = 'center';
        Screen.ctx.textBaseline = 'middle';
        Screen.ctx.fillStyle = '#fcdf6c';
        Screen.ctx.fillText(this.text, this.x, this.y);
    }
}