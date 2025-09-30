// Kart türleri ve sembolleri
const suits = [
	{ name: 'maça', symbol: '♠', color: 'black' },
	{ name: 'kupa', symbol: '♥', color: 'red' },
	{ name: 'sinek', symbol: '♣', color: 'black' },
	{ name: 'karo', symbol: '♦', color: 'red' }
];
const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];



// Oyuncunun eline 13 rastgele kart dağıt, sonra 4 grup halinde ve her grup kendi içinde sıralı olacak şekilde diz
function getPlayerHand() {
	let deck = [];
	for (let s = 0; s < 4; s++) {
		for (let r = 0; r < 13; r++) {
			deck.push({
				suit: suits[s],
				rank: ranks[r],
				suitIndex: s,
				rankIndex: r
			});
		}
	}
	// Karıştır
	for (let i = deck.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[deck[i], deck[j]] = [deck[j], deck[i]];
	}
	// Sadece ilk 13 kartı al
	let hand = deck.slice(0, 13);
	// 4 grup halinde ve her grup kendi içinde sıralı olacak şekilde sırala
	hand.sort((a, b) => {
		if (a.suitIndex !== b.suitIndex) return a.suitIndex - b.suitIndex;
		return a.rankIndex - b.rankIndex;
	});
	return hand;
}



// Tüm oyunculara aynı desteden benzersiz kartlar dağıt
function dealHands() {
	let deck = [];
	for (let s = 0; s < 4; s++) {
		for (let r = 0; r < 13; r++) {
			deck.push({
				suit: suits[s],
				rank: ranks[r],
				suitIndex: s,
				rankIndex: r
			});
		}
	}
	// Karıştır
	for (let i = deck.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[deck[i], deck[j]] = [deck[j], deck[i]];
	}
	// 4 oyuncuya sırayla 13'er kart dağıt
	const hands = [[], [], [], []];
	for (let i = 0; i < 52; i++) {
		hands[i % 4].push(deck[i]);
	}
	// Her el 4 grup halinde ve kendi içinde sıralı olsun
	for (let h = 0; h < 4; h++) {
		hands[h].sort((a, b) => {
			if (a.suitIndex !== b.suitIndex) return a.suitIndex - b.suitIndex;
			return a.rankIndex - b.rankIndex;
		});
	}
	return hands;
}


let hands = dealHands();
let playerHand = hands[0];
let botHands = [hands[1], hands[2], hands[3]];
let playedCards = [];
let currentPlayer = 0;
let turn = 0;

// Her oyuncunun el ve puan bilgisi
let playerStats = [
	{ el: 0, puan: 0 }, // siz
	{ el: 0, puan: 0 }, // oyuncu2
	{ el: 0, puan: 0 }, // oyuncu3
	{ el: 0, puan: 0 }  // oyuncu4
];


function renderPlayerHand() {
	const row1 = document.getElementById('my-cards-row-1');
	const row2 = document.getElementById('my-cards-row-2');
	row1.innerHTML = '';
	row2.innerHTML = '';
	for (let i = 0; i < 7; i++) {
		if (playerHand[i]) row1.appendChild(createCardElement(playerHand[i], i));
	}
	for (let i = 7; i < 13; i++) {
		if (playerHand[i]) row2.appendChild(createCardElement(playerHand[i], i));
	}
}


function createCardElement(card, idx) {
	const div = document.createElement('div');
	div.className = 'card ' + card.suit.color;
	div.innerHTML = `
		<div class="card-corner">${card.rank}</div>
		<div class="card-suit">${card.suit.symbol}</div>
	`;
	div.addEventListener('click', function() {
		if (currentPlayer === 0 && !div.classList.contains('disabled')) {
			if (canPlayCard(idx)) {
				playCard(idx);
			} else {
				div.classList.add('shake');
				setTimeout(() => div.classList.remove('shake'), 400);
			}
		}
	});
// Oyuncu için Batak kurallarına uygun kart atma kontrolü
function canPlayCard(idx) {
	if (playedCards.length % 4 === 0) return true; // Elin ilk atışı
	const trickStart = playedCards.length - (playedCards.length % 4);
	const leadSuit = playedCards[trickStart].card.suit.name;
	const mySuitCards = playerHand.filter(c => c.suit.name === leadSuit);
	// Yerdeki en iyi kartı bul
	const trickCards = playedCards.slice(trickStart, playedCards.length);
	let bestCard = trickCards[0].card;
	for (let i = 1; i < trickCards.length; i++) {
		const c = trickCards[i].card;
		if (c.suit.name === 'maça' && bestCard.suit.name !== 'maça') {
			bestCard = c;
		} else if (
			c.suit.name === bestCard.suit.name &&
			c.suit.name === leadSuit &&
			ranks.indexOf(c.rank) > ranks.indexOf(bestCard.rank)
		) {
			bestCard = c;
		} else if (
			c.suit.name === 'maça' && bestCard.suit.name === 'maça' &&
			ranks.indexOf(c.rank) > ranks.indexOf(bestCard.rank)
		) {
			bestCard = c;
		}
	}
	// Eğer elinde yerdeki en iyi kartı geçebilecek kart varsa, onu atmak zorundasın
	const higher = mySuitCards.filter(c => ranks.indexOf(c.rank) > ranks.indexOf(bestCard.rank));
	if (mySuitCards.length > 0) {
		if (bestCard.suit.name === leadSuit && higher.length > 0) {
			// Sadece geçebilecek kartı atabilirsin
			return ranks.indexOf(playerHand[idx].rank) > ranks.indexOf(bestCard.rank) && playerHand[idx].suit.name === leadSuit;
		} else if (bestCard.suit.name === leadSuit && higher.length === 0) {
			// Geçemiyorsan istediğin aynı türden kartı atabilirsin
			return playerHand[idx].suit.name === leadSuit;
		} else {
			// Yerdeki en iyi kart kozsa, istediğin aynı türden kartı atabilirsin
			return playerHand[idx].suit.name === leadSuit;
		}
	} else {
		// Koz var mı?
		const myTrumps = playerHand.filter(c => c.suit.name === 'maça');
		if (myTrumps.length > 0) {
			if (bestCard.suit.name === 'maça') {
				const higherTrump = myTrumps.filter(c => ranks.indexOf(c.rank) > ranks.indexOf(bestCard.rank));
				if (higherTrump.length > 0) {
					return playerHand[idx].suit.name === 'maça' && ranks.indexOf(playerHand[idx].rank) > ranks.indexOf(bestCard.rank);
				} else {
					return playerHand[idx].suit.name === 'maça';
				}
			} else {
				return playerHand[idx].suit.name === 'maça';
			}
		} else {
			// Hiçbiri yoksa istediğini atabilirsin
			return true;
		}
	}
}
	return div;
}


	// Artık kullanılmıyor (kart seçimi yerine kart oynama var)

// Kart oynama fonksiyonu
function playCard(idx) {
	// Kartı ortaya ekle
	playedCards.push({
		player: currentPlayer,
		card: playerHand[idx]
	});
	// Kartı elden çıkar
	playerHand.splice(idx, 1);
	renderPlayerHand();
	renderPlayedCards();
	nextTurn();
}



// Bot oyuncuların kart atması (Batak kurallarına uygun ve eli almaya çalışır)
function botPlay(botIdx) {
	const botHand = botHands[botIdx-1];
	if (botHand.length === 0) return;
	let cardIdx = 0;
	if (playedCards.length % 4 !== 0) {
		// Yerdeki ilk kartın türü
		const trickStart = playedCards.length - (playedCards.length % 4);
		const leadSuit = playedCards[trickStart].card.suit.name;
		// O ana kadar atılan kartlar
		const trickCards = playedCards.slice(trickStart, playedCards.length);
		// O ana kadar en iyi kartı bul
		let bestCard = trickCards[0].card;
		let bestPlayer = trickCards[0].player;
		for (let i = 1; i < trickCards.length; i++) {
			const c = trickCards[i].card;
			if (c.suit.name === 'maça' && bestCard.suit.name !== 'maça') {
				bestCard = c;
				bestPlayer = trickCards[i].player;
			} else if (
				c.suit.name === bestCard.suit.name &&
				c.suit.name === leadSuit &&
				ranks.indexOf(c.rank) > ranks.indexOf(bestCard.rank)
			) {
				bestCard = c;
				bestPlayer = trickCards[i].player;
			} else if (
				c.suit.name === 'maça' && bestCard.suit.name === 'maça' &&
				ranks.indexOf(c.rank) > ranks.indexOf(bestCard.rank)
			) {
				bestCard = c;
				bestPlayer = trickCards[i].player;
			}
		}
		// Aynı türden kartlar
		const sameSuitCards = botHand
			.map((c, i) => ({c, i}))
			.filter(obj => obj.c.suit.name === leadSuit);
			if (sameSuitCards.length > 0) {
				// Geçebilecek kart var mı?
				const higher = sameSuitCards.filter(obj => ranks.indexOf(obj.c.rank) > ranks.indexOf(bestCard.rank));
				if (bestCard.suit.name === leadSuit && higher.length > 0) {
					// Geçebiliyorsa geçmek zorunda, en küçük geçen kartı at
					cardIdx = higher.sort((a, b) => ranks.indexOf(a.c.rank) - ranks.indexOf(b.c.rank))[0].i;
				} else if (bestCard.suit.name === leadSuit && higher.length === 0) {
					// Geçemiyorsa en küçük aynı türden kartı at
					cardIdx = sameSuitCards[0].i;
				} else {
					// Yerdeki en iyi kart kozsa, istediği kartı atabilir (renk mecburiyeti yok)
					cardIdx = sameSuitCards[0].i;
				}
			} else {
			// Koz (maça) var mı?
			const trumpCards = botHand
				.map((c, i) => ({c, i}))
				.filter(obj => obj.c.suit.name === 'maça');
			if (trumpCards.length > 0) {
				// Kozla geçebilecek var mı?
				if (bestCard.suit.name === 'maça') {
					const higherTrump = trumpCards.filter(obj => ranks.indexOf(obj.c.rank) > ranks.indexOf(bestCard.rank));
					if (higherTrump.length > 0) {
						cardIdx = higherTrump.sort((a, b) => ranks.indexOf(a.c.rank) - ranks.indexOf(b.c.rank))[0].i;
					} else {
						// Geçemiyorsa en küçük koz
						cardIdx = trumpCards[0].i;
					}
				} else {
					// Koz atmak yeterli
					cardIdx = trumpCards[0].i;
				}
			} else {
				// Hiçbiri yoksa en küçük kartı at
				cardIdx = 0;
			}
		}
	} else {
		// Elin ilk atışı, istediğini atabilir (en baştaki kart)
		cardIdx = 0;
	}
	playedCards.push({
		player: botIdx,
		card: botHand[cardIdx]
	});
	botHand.splice(cardIdx, 1);
	renderPlayedCards();
	nextTurn();
}

// Ortaya atılan kartları göster

function renderPlayedCards() {
	const area = document.getElementById('played-cards');
	area.innerHTML = '';
	// Sıralama: 0: siz (alt), 1: sol, 2: üst, 3: sağ
	const positions = [
		{ x: 0, y: 28, rot: 0, z: 2 },    // siz (alt)
		{ x: -38, y: 0, rot: -18, z: 2 }, // sol
		{ x: 0, y: -28, rot: 0, z: 2 },   // üst
		{ x: 38, y: 0, rot: 18, z: 2 }    // sağ
	];
	for (let i = 0; i < playedCards.length; i++) {
		const pc = playedCards[i];
		const pos = positions[pc.player];
		const div = document.createElement('div');
		div.className = 'card ' + pc.card.suit.color;
		div.style.position = 'absolute';
		div.style.left = '50%';
		div.style.top = '50%';
		// Her kart biraz offsetli ve açılı gelsin, üst üste binmesin
		let offset = (i - 1) * 8; // 2. ve 3. kart biraz kayık gelsin
		let rotate = pos.rot;
		if (pc.player === 0) {
			// Alt oyuncu (siz) için kartlar biraz yukarı ve açılı gelsin
			div.style.transform = `translate(-50%, -50%) translateY(${pos.y + offset}px) rotate(${rotate}deg)`;
		} else if (pc.player === 2) {
			// Üst oyuncu için
			div.style.transform = `translate(-50%, -50%) translateY(${pos.y - offset}px) rotate(${rotate}deg)`;
		} else if (pc.player === 1) {
			// Sol oyuncu için
			div.style.transform = `translate(-50%, -50%) translateX(${pos.x - offset}px) rotate(${rotate}deg)`;
		} else if (pc.player === 3) {
			// Sağ oyuncu için
			div.style.transform = `translate(-50%, -50%) translateX(${pos.x + offset}px) rotate(${rotate}deg)`;
		}
		div.style.zIndex = (i + 1) + pos.z;
		div.innerHTML = `
			<div class="card-corner">${pc.card.rank}</div>
			<div class="card-suit">${pc.card.suit.symbol}</div>
		`;
		area.appendChild(div);
	}
	area.style.position = 'relative';
	area.style.width = '120px';
	area.style.height = '120px';
}

function playerName(idx) {
	if (idx === 0) return 'siz';
	return 'Oyuncu ' + (idx+1);
}

// Sıradaki oyuncuya geç

function nextTurn() {
	currentPlayer = (currentPlayer + 1) % 4;
	turn++;
	if (turn % 4 === 0) {
		// 4 kart atıldı, eli kim aldı?
		setTimeout(() => {
			const winner = calculateTrickWinner();
			// El ve puan güncelle
			playerStats[winner].el++;
			playerStats[winner].puan++;
			updatePlayerStats();
			playedCards = [];
			renderPlayedCards();
			currentPlayer = winner;
			// 13 el bitti mi? (her oyuncunun kartı bitti mi?)
			if (playerHand.length === 0) {
				setTimeout(() => {
					hands = dealHands();
					playerHand = hands[0];
					botHands = [hands[1], hands[2], hands[3]];
					playedCards = [];
					currentPlayer = 0;
					turn = 0;
					// El sayıları sıfırlanır, puanlar kalır
					playerStats.forEach(p => p.el = 0);
					renderPlayerHand();
					renderPlayedCards();
					updatePlayerStats();
				}, 1000);
			} else if (currentPlayer !== 0) {
				setTimeout(() => botPlay(currentPlayer), 700);
			}
		}, 600);
	} else {
		// Botların sırasıysa otomatik oynat
		if (currentPlayer !== 0) {
			setTimeout(() => botPlay(currentPlayer), 700);
		}
	}
}

// Oyuncu puanlarını ekrana yaz
function updatePlayerStats() {
	// Siz (alt)
	const myScore = document.querySelector('.table-player-bottom .player-score');
	if (myScore) myScore.textContent = `El: ${playerStats[0].el} | Puan: ${playerStats[0].puan}`;
	// Sol
	const leftScore = document.querySelector('.table-player-left .player-score');
	if (leftScore) leftScore.textContent = `El: ${playerStats[1].el} | Puan: ${playerStats[1].puan}`;
	// Üst
	const topScore = document.querySelector('.table-player-top .player-score');
	if (topScore) topScore.textContent = `El: ${playerStats[2].el} | Puan: ${playerStats[2].puan}`;
	// Sağ
	const rightScore = document.querySelector('.table-player-right .player-score');
	if (rightScore) rightScore.textContent = `El: ${playerStats[3].el} | Puan: ${playerStats[3].puan}`;
}
// Batak kurallarına göre eli kimin aldığını hesapla (koz: maça)
function calculateTrickWinner() {
	if (playedCards.length < 4) return 0;
	const leadSuit = playedCards[0].card.suit.name; // ilk atılan kartın türü
	let winnerIdx = 0;
	let winnerCard = playedCards[0].card;
	let winnerPlayer = playedCards[0].player;
	for (let i = 1; i < 4; i++) {
		const pc = playedCards[i];
		// Eğer koz (maça) atıldıysa ve önceki kart koz değilse, bu kazanır
		if (pc.card.suit.name === 'maça' && winnerCard.suit.name !== 'maça') {
			winnerIdx = i;
			winnerCard = pc.card;
			winnerPlayer = pc.player;
		} else if (
			pc.card.suit.name === winnerCard.suit.name &&
			pc.card.suit.name === leadSuit &&
			ranks.indexOf(pc.card.rank) > ranks.indexOf(winnerCard.rank)
		) {
			// Aynı türden daha büyük kart atıldıysa
			winnerIdx = i;
			winnerCard = pc.card;
			winnerPlayer = pc.player;
		} else if (
			pc.card.suit.name === 'maça' && winnerCard.suit.name === 'maça' &&
			ranks.indexOf(pc.card.rank) > ranks.indexOf(winnerCard.rank)
		) {
			// İkisi de kozsa, büyüğü kazanır
			winnerIdx = i;
			winnerCard = pc.card;
			winnerPlayer = pc.player;
		}
	}
	return winnerPlayer;
}

// Yeni Oyun butonu işlevi


document.addEventListener('DOMContentLoaded', function() {
	renderPlayerHand();
	renderPlayedCards();
	updatePlayerStats();
	const newGameBtn = document.getElementById('new-game-btn');
	if (newGameBtn) {
		newGameBtn.addEventListener('click', function() {
			hands = dealHands();
			playerHand = hands[0];
			botHands = [hands[1], hands[2], hands[3]];
			playedCards = [];
			currentPlayer = 0;
			turn = 0;
			playerStats = [
				{ el: 0, puan: 0 },
				{ el: 0, puan: 0 },
				{ el: 0, puan: 0 },
				{ el: 0, puan: 0 }
			];
			renderPlayerHand();
			renderPlayedCards();
			updatePlayerStats();
		});
	}
	// Eğer sıra botlardaysa otomatik başlat
	if (currentPlayer !== 0) {
		setTimeout(() => botPlay(currentPlayer), 700);
	}
});
