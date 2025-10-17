"use strict";

import Screen from './screen.js';
import Sprite from './sprite.js';
import Utils from './utils.js';

const growScale = 1.1;

export default class Button extends Sprite {

    constructor(x, y, width, height, image) {
        super(x, y, width, height, image);
        this.size = (width + height) / 2;

        this.activate = null;
        this.isHighlighted = false;
        this.isHidden = false;
    }

    async onMouseClick() {
        if (this.isHidden) {
            return;
        }
        this.onMouseMove();
        if (this.isHighlighted && this.activate) {
            await this.activate();
        }
    }

    onMouseMove(mouse=Screen.mouse) {
        if (!mouse || this.isHidden) {
            return;
        }

        const wasHighlighted = this.isHighlighted;
        const isHighlighted = (
            mouse.clientX > this.x - this.width / 2 && 
            mouse.clientY > this.y - this.height / 2 &&
            mouse.clientX < this.x + this.width / 2 &&
            mouse.clientY < this.y + this.height / 2);
            
        if (isHighlighted && !wasHighlighted) {
            this.grow();
        }
        if (!isHighlighted && wasHighlighted) {
            this.shrink();
        }

        this.isHighlighted = isHighlighted;
    }

    hide() {
        this.isHidden = true;
        if (this.isHighlighted) {
            this.shrink();
            this.isHighlighted = false;
        }
    }

    show() {
        this.isHidden = false;
        this.onMouseMove();
    }

    grow() {
        Utils.assert(!this.isHighlighted, 
            'tried to grow highlighted button');
        this.width *= growScale;
        this.height *= growScale;
    }

    shrink() {
        Utils.assert(this.isHighlighted, 
            'tried to shrink non-highlighted button');
        this.width /= growScale;
        this.height /= growScale;
    }

    update() {
        super.update();
    }

    render() {
        if (this.isHidden) {
            return;
        }
        if (this.isHighlighted) {
            const lightRadius = this.size;
            const light = Screen.ctx.createRadialGradient(
                this.x, this.y, 0, this.x, this.y, lightRadius);
            light.addColorStop(0, 'rgba(255, 255, 200, 0.5)');
            light.addColorStop(1, 'rgba(255, 255, 200, 0)');

            Screen.ctx.fillStyle = light;
            Screen.ctx.beginPath();
            Screen.ctx.arc(this.x, this.y, lightRadius, 0, Math.PI * 2);
            Screen.ctx.fill();
        }
        super.render();
    }
}