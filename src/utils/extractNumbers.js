const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export default function extractNumber(text, _default=1) {
    const res = text.split('').filter(x => numbers.includes(x)).join('')
    const i = parseInt(res)
    if(isNaN(i)) { return _default }
    return i
}