"use strict";

import Game from './game.js';
import Screen from './screen.js';
import Button from './button.js';
import Card from './card.js';
import Images from './images.js';
import Utils from './utils.js';

const settingsButtonScale = 0.07;

const confirmScalers = {
    width: 0.2,
    height: 0.06
}

const actionScalers = {
    y: 0.6,
    width: 0.2,
    height: 0.06
}

const Buttons = {

    init() {
        this.settingsButton = initSettingsButton();
        this.actionButtons = initActionButtons();
        this.confirmButton = initConfirmButton();

        document.addEventListener('mousemove', mouse => {
            this.confirmButton.onMouseMove();
            this.settingsButton.onMouseMove(mouse);
            for (const action in this.actionButtons) {
                this.actionButtons[action].onMouseMove(mouse);
            }
        });

        document.addEventListener('mousedown', _ => {
            this.confirmButton.onMouseClick();
            this.settingsButton.onMouseClick();
            for (const action in this.actionButtons) {
                this.actionButtons[action].onMouseClick();
            }
        });
    },

    getActionButtons(actionTypes) {
        return actionTypes.map(type => this.actionButtons[type]);
    },

    showActionButtons(actionButtons) {
        const layout = getActionButtonLayout(actionButtons);
        for (let i = 0; i < actionButtons.length; i++) {
            actionButtons[i].x = layout[i].x;
            actionButtons[i].y = layout[i].y
            actionButtons[i].show();
        }
    },

    hideActionButtons() {
        for (const action in this.actionButtons) {
            this.actionButtons[action].hide();
        }
    },

    async awaitConfirmButton() {
        await new Promise(resolve => {
            this.confirmButton.activate = async () => {
                this.confirmButton.hide();
                resolve();
            } 
        });
    },

    render() {
        this.confirmButton.render();
        this.settingsButton.render();
        for (const action in this.actionButtons) {
            this.actionButtons[action].render();
        }
    }
}

function initButton(x, y, width, height, imageName, activate) {
    const button = new Button(
        x, y, width, height, Images.cache[imageName]);
    button.activate = activate;
    return button;
}

function initActionButtons() {
    const actionButtons = {};
    for (const action in Game.actions) {
        const actionButton = initButton(
            0, 
            0, 
            Screen.size * actionScalers.width,
            Screen.size * actionScalers.height,
            `${action}_icon`, 
            () => Utils.assert(false, 'action used before assignment'), 
        );
        actionButton.hide();
        actionButtons[Game.actions[action]] = actionButton;
    }
    return actionButtons;
}

function initSettingsButton() {
    const diameter = Screen.size * settingsButtonScale;
     const settingsButton = initButton(
        Screen.width - diameter / 2 - Card.gap,
        Screen.height - diameter / 2 - Card.gap,
        diameter,
        diameter,
        'settings_icon',
        () => window.location.href = '/settings'
    );
    settingsButton.show();
    return settingsButton;
}

function initConfirmButton() {
    const confirmButton = initButton(
        0, 
        0,
        Screen.size * confirmScalers.width,
        Screen.size * confirmScalers.height,
        'confirm_icon',
        () => Utils.assert(false, 'action used before assignment'), 
    );
    confirmButton.hide();
    
    return confirmButton;
}

function getActionButtonLayout(actionButtons) {
    let width = Card.gap * (actionButtons.length - 1);
    for (let i = 0; i < actionButtons.length - 1; i++) {
        width += actionButtons[i].width;
    }
    let x = Screen.width / 2 - width / 2;
    const layout = [];
    for (const button of actionButtons) {
        layout.push({
            x: x,
            y: Screen.height * actionScalers.y,
        });
        x += button.width + Card.gap;
    }
    return layout;
}

export default Buttons;