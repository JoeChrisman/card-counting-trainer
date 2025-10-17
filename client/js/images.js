"use strict";

import Card from './card.js';
import Utils from './utils.js';

const path = 'res';
const extension = 'png';

const Images = {
    cache: {},

    async load() {
        await Promise.all(getImageNames().map(async name => {
            const image = await loadImage(`${path}/${name}.${extension}`);
            Utils.assert(image, 'loaded invalid image');
            Images.cache[name] = image;
            return image;
        }));
    }
}

function getImageNames() {
    const names = [
        'card_back',

        'settings_icon', 
        'confirm_icon',

        'hit_icon',
        'stand_icon',
        'double_icon',
        'split_icon',
        'surrender_icon',

        'table_h17', 
        'table_s17',

        'chip_icon_yellow',
        'chip_icon_purple',
        'chip_icon_black',
        'chip_icon_orange',
        'chip_icon_green',
        'chip_icon_blue',
        'chip_icon_red',
        'chip_icon_white'
    ];
    
    for (let suit = Card.heart; suit <= Card.spade; suit++) {
        for (let rank = Card.two; rank <= Card.ace; rank++) {
            names.push(Card.getCardName(rank, suit));
        }
    }
    return names;
}

async function loadImage(path) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            resolve(img);
        }
        img.onerror = () => reject(
            new Error(`Failed to load image ${path}`));

        img.src = path;
    });
}

export default Images;