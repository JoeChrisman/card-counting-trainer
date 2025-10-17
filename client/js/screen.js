"use strict";

import Game from './game.js';
import Storage from './storage.js';
import Discard from './discard.js';
import Dealer from './dealer.js';
import Shoe from './shoe.js';
import Buttons from './buttons.js';
import Images from './images.js';

const tableImageScalers = {
    x: 0.5,
    y: 0.3,
    width: 1,
    height: 0.6
};

const Screen = {
    
    init() {
        this.canvas = document.getElementById('canvas');    
        this.ctx = this.canvas.getContext('2d');

        fillWindow();

        this.lastFrameTime = 0;
        this.frameDelta = 0.015;

        this.mouse = null;
    },

    animate() {
        const frame = () => {
            render();
            requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    }
};

function fillWindow() {
    Screen.canvas.width = window.innerWidth;
    Screen.canvas.height = window.innerHeight;
    Screen.width = Screen.canvas.width;
    Screen.height = Screen.canvas.height;
    Screen.size = Math.min(Screen.width, Screen.height);
}

function render() {
    Game.update();

    const width = Screen.width;
    const height = Screen.height;
    const size = Screen.size;

    Screen.ctx.fillStyle = '#013220';
    Screen.ctx.fillRect(0, 0, width, height);

    const tableImageWidth = size * tableImageScalers.width;
    const tableImageHeight = size * tableImageScalers.height;
    const tableImage = Images.cache[Storage.isHitSoft17 ? 
        'table_h17' : 'table_s17'];
        
    Screen.ctx.drawImage(
        tableImage,
        width * tableImageScalers.x - tableImageWidth / 2,
        height * tableImageScalers.y - tableImageHeight / 2,
        tableImageWidth,
        tableImageHeight);
        
    Discard.render();
    Dealer.render();
    Game.players.forEach(player => player.bettingBox.render());
    Game.players.forEach(player => player.bankroll.render());
    Game.players.forEach(player => player.hand.render());
    Shoe.render();
    Buttons.render();

    const frameTime = performance.now();
    Screen.frameDelta = (frameTime - Screen.lastFrameTime) / 1000;
    Screen.lastFrameTime = frameTime;
}

window.addEventListener('mousemove', (mouse) => {
    Screen.mouse = mouse;
});

export default Screen;