const topics = [
    ['NY.GDP.MKTP.CD', 'the largest economy by nominal GDP', 'usd'],
    ['NY.GDP.PCAP.CD', 'the highest GDP per person', 'usd'],
    ['SP.POP.TOTL', 'the largest population', 'people'],
    ['AG.LND.AGRI.ZS', 'the highest share of land used for agriculture'],
    ['AG.LND.FRST.ZS', 'the highest percentage of land covered by forests'],
    ['EN.POP.DNST', 'the most people per square kilometer of land', 'density'],
    ['IT.NET.USER.ZS', 'the highest share of people using the internet'],
    ['SP.DYN.LE00.IN', 'the longest life expectancy at birth', 'years'],
    ['SP.POP.65UP.TO.ZS', 'the highest share of people aged 65 or older'],
    ['SP.POP.TOTL.FE.ZS', 'the highest female share of the population'],
    ['SP.URB.TOTL.IN.ZS', 'the highest percentage of people living in urban areas']
];

const byId = id => document.getElementById(id);
const choices = byId('choices');
const next = byId('next');
const heading = byId('question');
const feedback = byId('feedback');
const source = byId('source');
let rounds, index, score;

function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function format(value, unit) {
    const big = unit === 'people' || unit === 'usd';
    const number = value.toLocaleString('en-US', big
        ? { notation: 'compact', maximumSignificantDigits: 3 }
        : { maximumFractionDigits: 2 });
    if (unit === 'usd') return '$' + number;
    if (unit === 'people') return number;
    if (unit === 'density') return number + ' people/km²';
    if (unit === 'years') return number + ' years';
    return number + '%';
}

function start() {
    rounds = shuffle(topics).slice(0, 5);
    score = index = 0;
    byId('progress').replaceChildren(...rounds.map(() => document.createElement('span')));
    showRound();
}

function showRound() {
    next.hidden = true;
    feedback.textContent = '';
    choices.replaceChildren();
    byId('score').textContent = 'Score ' + score + ' / 5';
    if (index === rounds.length) {
        byId('round').textContent = 'Quiz complete';
        heading.textContent = 'You scored ' + score + ' out of 5!';
        feedback.textContent = 'Want to try again with five new matchups?';
        source.href = 'https://data.worldbank.org/';
        next.textContent = 'Play again';
        next.hidden = false;
        return;
    }
    const [id, prompt, unit] = rounds[index];
    source.href = 'https://data.worldbank.org/indicator/' + id + '?start=2022&end=2022';
    byId('round').textContent = 'Question ' + (index + 1) + ' of 5';
    const segment = byId('progress').children[index];
    segment.className = 'current';
    heading.textContent = 'Which country had ' + prompt + ' in 2022?';

    // Avoid ties even after the displayed numbers are rounded.
    const options = [];
    for (const [country, value] of shuffle(Object.entries(countryData[id]))) {
        const label = format(value, unit);
        if (options.some(item => item.label === label)) continue;
        options.push({ country, value, label });
        if (options.length === 4) break;
    }
    const winner = options.reduce((a, b) => a.value > b.value ? a : b);
    options.forEach(option => {
        const button = document.createElement('button');
        const flag = document.createElement('img');
        flag.src = 'assets/img/flags/' + flagCodes[option.country] + '.svg';
        flag.alt = '';
        flag.width = 40;
        flag.height = 30;
        button.append(flag, option.country);
        choices.append(button);
        button.onclick = () => {
            if (button.disabled) return;
            const correct = option === winner;
            if (correct) score++;
            segment.className = correct ? 'right' : 'wrong';
            byId('score').textContent = 'Score ' + score + ' / 5';
            options.forEach((item, j) => {
                const box = choices.children[j];
                box.disabled = true;
                if (item === winner) box.className = 'right';
                else if (item === option) box.className = 'wrong';
                const detail = document.createElement('small');
                detail.textContent = item.label;
                box.append(detail);
            });
            feedback.textContent = (correct ? 'Correct! ' : 'Not quite. ') +
                winner.country + ' led these four with ' + winner.label + '.';
            next.textContent = index === 4 ? 'See results →' : 'Next question →';
            next.hidden = false;
            next.focus({ preventScroll: true });
        };
    });
}

next.onclick = () => {
    if (index === rounds.length) start();
    else { index++; showRound(); }
    heading.focus();
};
start();

// Offset the two ribbons so different flags frame the quiz on smaller screens.
const flags = shuffle(Object.values(flagCodes));
document.querySelectorAll('.flag-border').forEach((border, row) => {
    for (let i = 0; i < flags.length * 2; i++) {
        const flag = document.createElement('img');
        const code = flags[(i + row * Math.floor(flags.length / 2)) % flags.length];
        flag.src = 'assets/img/flags/' + code + '.svg';
        flag.alt = '';
        border.append(flag);
    }
});
