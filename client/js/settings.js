"use strict";

import Storage from './storage.js';
import Utils from './utils.js';

Storage.read();

const sliderNames = [
    'numPlayers',
    'numDecks',
    'deckPenetration',

    'dealingSpeed',
    'collectionSpeed',
    'bettingSpeed',

    'startingMoney'
];

const toggleNames = [
    'isHitSoft17'
]

function saveAndExit() {
    for (const name of sliderNames) {
        const slider = document.getElementById(name);
        Utils.assert(slider, 'failed to find slider');
        Storage[name] = Number(slider.value);
    }

    for (const name of toggleNames) {
        const toggle = document.getElementById(name);
        Utils.assert(toggle, 'failed to find toggle');
        Storage[name] = toggle.classList.contains('enabled');
    }
    
    Storage.write();
    exit();
}

function exit() {
    window.location.href = './play';
}

function updateUi(isDefaults=false) {
    for (const name of sliderNames) {
        const value = isDefaults ? 
            Storage.defaults[name] : Storage[name];

        Utils.assert(typeof value === 'number',
            'invalid type in slier defaults');

        const slider = document.getElementById(name);
        Utils.assert(slider, 'failed to find slider');

        const display = document.getElementById(`${name}Display`);
        Utils.assert(display, 'failed to find display');

        slider.value = value;
        display.textContent = `${value}`;
    }

    for (const name of toggleNames) {
        const enabled = isDefaults ? 
            Storage.defaults[name] : Storage[name];

        Utils.assert(typeof enabled === 'boolean', 
            'invalid type in toggle defaults');

        const button = document.getElementById(name);
        Utils.assert(button, 'failed to find button');

        if (enabled) {
            button.innerText = 'Enabled'
            button.classList.add('enabled');
        } else {
            button.innerText = 'Disabled'
            button.classList.remove('enabled');
        }
    }
}

function handleSliders() {
    for (const name of sliderNames) {
        const slider = document.getElementById(name);
        Utils.assert(slider, 'failed to find slider');

        slider.addEventListener('input', () => {
            const display = document.getElementById(`${name}Display`);
            Utils.assert(display, 'failed to find slider display');

            display.textContent = `${slider.value}`;
        });
    }
}

function handleToggles() {
    for (const name of toggleNames) {
        const button = document.getElementById(name);
        Utils.assert(button, 'failed to find button');

        button.addEventListener('click', () => {
            const enabled = button.classList.contains('enabled');
            if (enabled) {
                button.innerText = 'Disabled'
                button.classList.remove('enabled');
            } else {
                button.innerText = 'Enabled'
                button.classList.add('enabled');
            }
        });
    }
}

function handleButtons() {
    const save = document.getElementById('save');
    const cancel = document.getElementById('cancel');
    const reset = document.getElementById('reset');

    save.onclick = saveAndExit;
    cancel.onclick = exit;
    reset.onclick = () => updateUi(true);
}

document.addEventListener('DOMContentLoaded', () => {
    updateUi();
    handleSliders();
    handleToggles();
    handleButtons();
});