const isDebug = true;

const Utils = {

    assert(condition, message='assert failed') {
        if (isDebug && !condition) {
            throw new Error(message);
        }
    },

    async delay(millis)
    {
        this.assert(millis > 0, 'invalid delay time');
        return new Promise(resolve => setTimeout(resolve, millis));
    },

    getRandomPointInCircle(x, y, radius) {
        const distance = radius * Math.sqrt(Math.random());
        const angle = Math.PI * 2 * Math.random();
        return {
            x: x + distance * Math.sin(angle),
            y: y + distance * Math.cos(angle)
        }
    }
}

export default Utils;