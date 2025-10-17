"use strict";

import Screen from './screen.js';
import Utils from './utils.js';

export default class Sprite {
    
    constructor(x, y, width, height, image, rotation=0) {
        Utils.assert(width > 0, 'sprite was given invalid width');
        Utils.assert(height > 0, 'sprite was given invalid height');

        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.rotation = rotation;
        this.image = image;
        this.resolve = null;

        this.velocity = 0;
        this.direction = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.rotationVelocity = 0;
    }

    moveTo(targetX, targetY, targetRotation, velocity) {
        Utils.assert(velocity, 'tried to give sprite falsy velocity');
        Utils.assert(velocity > 0, 'tried to give sprite negative velocity');

        if (this.isMoving) {
            console.warn('redirected sprite');
            this.resolve();
        }
    
        return new Promise(resolve => {
            this.isMoving = true;
            this.resolve = resolve;
            if (targetX === this.x && targetY === this.y) {
                this.isMoving = false;
                resolve();
                return;
            }
            this.targetX = targetX;
            this.targetY = targetY;
            this.targetRotation = targetRotation;

            this.velocity = velocity * Screen.frameDelta * 100;

            const xOffset = targetX - this.x;
            const yOffset = targetY - this.y;
            const distance = Math.sqrt(xOffset * xOffset + yOffset * yOffset);

            // probably will never happen, but just in case...
            if (velocity === 0 || distance === 0) {
                this.isMoving = false;
                resolve();
                return;
            }
            this.direction = Math.atan2(xOffset, yOffset);
            const rotationNeeded = targetRotation - this.rotation;
            const framesNeeded = distance / velocity;
            this.rotationVelocity = 
                (rotationNeeded / framesNeeded) * Screen.frameDelta * 100;
        });
    }

    update() {
        if (!this.isMoving) {
            return;
        }

        this.x += this.velocity * Math.sin(this.direction);
        this.y += this.velocity * Math.cos(this.direction);
        this.rotation += this.rotationVelocity;

        const dx = this.x - this.targetX;
        const dy = this.y - this.targetY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.velocity) {
            this.x = this.targetX;
            this.y = this.targetY;
            this.rotation = this.targetRotation;
            this.rotationVelocity = 0;
            this.velocity = 0;
            this.direction = 0;
            this.isMoving = false;
            this.resolve();
        }
    }

    render(ctx=Screen.ctx) {
        ctx.save();

        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        ctx.translate(
            -(this.x + this.width / 2), -(this.y + this.height / 2));
        ctx.drawImage(
            this.image,
            Math.floor(this.x),
            Math.floor(this.y),
            this.width,
            this.height);
            
        ctx.restore();
    }
}