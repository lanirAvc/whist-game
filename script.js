const suits = ["Clubs","Diamonds","Hearts","Spades"];

const values = [ "2","3","4","5","6","7","8","9","10","Jack","Queen","King","Ace"];
const bidSuits = ["Clubs","Diamonds","Hearts","Spades","NoTrump"];
let deck =[];

for (let i =0; i<suits.length;i++){
    for (let j =0;j <values.length;j++){
        deck.push({suit: suits[i],
        value:values[j]})}
}


function shuffle(cards) {
    for ( let i = cards.length -1 ; i>0 ; i-- ){
    
        let j =Math.floor(Math.random()*(i+1));
        [cards[i],cards[j]]=[cards[j],cards[i]];
    }
}
function deal(cards){
   const hands= [[],[],[],[]];
   
    for (let k = 0; k < cards.length ; k++ ){
        hands[k%4].push(cards[k]);
    }
    return hands;
    
}

function playComputerTurn(p){
    currentPlayer = (currentPlayer + 1) % 4;
    const legal =legalCards(players[p].hand,leadSuit)
    const computerCard = legal[0];
    const index = players[p].hand.indexOf(computerCard);
    players[p].hand.splice(index,1);
    tableCards[p]=computerCard;
    cardsPlayed++;
    if (leadSuit== null){
        leadSuit = computerCard.suit;
    }
    const slot = document.getElementById("slot"+p)
    const computerImg = document.createElement("img");
    computerImg.src = "cards/"+ computerCard.suit + "_" +computerCard.value+ ".png";
    computerImg.className = "card";
    slot.appendChild(computerImg);
}

function sortHand(hand){
    hand.sort((a,b) =>{
        const suitDiff = suits.indexOf(a.suit) -suits.indexOf(b.suit);
        if (suitDiff !== 0) {return suitDiff;}
        else{ return values.indexOf(a.value)-values.indexOf(b.value); 
           
        }

    });
}
function legalCards(hand,leadSuit){
    const matching = hand.filter(c => c.suit === leadSuit);
    if (matching.length == 0) {
        return hand;
    }
    return matching;
}
function countHighCards(hand){
    const highCards = hand.filter(c => c.value === "King" ||c.value === "Ace");
    return highCards.length;
}
function countTopTricks(hand){
    let topTricksCounter = 0
    for (let i =0;i<suits.length;i++){
        for(let k=values.length-1;k>=0;k--){
          if(hand.some(c => (c.suit === suits[i]) && ( c.value === values[k]))){
           topTricksCounter ++;
          }else{break;}
        }

    }
    return topTricksCounter;
}
function countBySuit (hand){
    const shape = {Clubs :0, Diamonds: 0, Hearts: 0, Spades: 0 };
    for (const x of hand){
        shape[x.suit] ++}
    return shape;
}

function seqBySuit(hand){
    const seqBySuitCounter = {Clubs :0, Diamonds: 0, Hearts: 0, Spades: 0};
    for (let i =0;i<suits.length;i++){
        for(let k=values.length-1;k>=0;k--){
          if(hand.some(c => (c.suit === suits[i]) && ( c.value === values[k]))){
           seqBySuitCounter[suits[i]] ++;
          }else{break;}
        }

    }
    return seqBySuitCounter;
}

function countGuardedHonors(hand, seqBySuit, countBySuit){
    let guardedCount = 0
        for (let i =0;i<suits.length;i++){
            for(let k=values.length-1;k>=0;k--){
            const p =values.length - k;
            if (hand.some(c => (c.suit === suits[i]) && ( c.value === values[k])) && (p > seqBySuit[suits[i]]) &&(countBySuit[suits[i]] >= p)){
            guardedCount++;}
            }

        }
    return guardedCount;
}
function estimateTricks (hand){
const seqResault = seqBySuit(hand);
const countResault = countBySuit(hand);
return (countTopTricks(hand)+countGuardedHonors(hand,seqResault,countResault));}

function isHigher(a,b){
 if(a.tricks !== b.tricks){
     return (a.tricks>b.tricks);}
else{
return bidSuits.indexOf(a.suit)>bidSuits.indexOf(b.suit)
}
}
function longestSuit(hand){
   const counts   = countBySuit(hand)
    let maxCount = -1
    let bestSuit = null
for (let i=0;i<suits.length;i++){
   if (counts[suits[i]]>=maxCount){
maxCount=counts[suits[i]]
bestSuit =suits[i]
}

}
    return bestSuit;
}

 
function computerBid (hand,currentBid,minBid){
const estimate  = estimateTricks(hand);
const suit = longestSuit(hand);
const candidate = { tricks: estimate, suit: suit };
if  (estimate<minBid){return null;}
if  ((currentBid !== null)&&(!isHigher(candidate,currentBid))){return null;}
return candidate;}

function turnManager(){
    while(cardsPlayed<4){
        const player = (startingPlayer+ cardsPlayed )%4;
        if (!players[player].isHuman){
            playComputerTurn(player);
        }
        else{
            myTurn = true;
            return;
        }
    }
    let winnerIndex = findWinner();
    roundsPlayed++;
    players[winnerIndex].tricksWon++;
    playerInfo();
    startingPlayer= winnerIndex;
    setTimeout(function(){
    leadSuit = null;
    cardsPlayed = 0;
    for(let i=3;i>=0;i--){
        tableCards[i] =null;
        const endOfTurn =document.getElementById("slot"+i);
        endOfTurn.textContent= "";
        }
    if (roundsPlayed ===13 ){
        statusP.textContent ="נגמר המשחקון";
        let metCount = 0;
        for (let i=0;i<4;i++){
            if (players[i].bid === players[i].tricksWon){
                metCount++;
            }
        }
        if(metCount > 0){
            for (let i = 0;i<4;i++){
                players[i].score  +=calculateScore( players[i],totalBids);
                
                if (metCount===1 && players[i].bid === players[i].tricksWon){
                    players[i].score += 50
                }
            }
        }
        else{
            statusP.textContent ="המשחקון נפסל כי אף אחד לא עמד בהימור שלו"
        }
    console.log(players.map(p => p.score));
            
}else{
        turnManager();
        }
    },1500);
  
    
}

function findWinner(){
    let winningSuit = leadSuit;
    for (const card of tableCards) {
    if (card !== null && card.suit === trump) {
        winningSuit = trump;
    }
}
    let winnerIndex = null;
    for (let i = 0; i < 4; i++) {
        if (tableCards[i].suit=== winningSuit) {
                if (winnerIndex === null || values.indexOf(tableCards[i].value) > values.indexOf(tableCards[winnerIndex].value)) {
            winnerIndex = i;
            }
        }
    }
    return winnerIndex;
}

function calculateScore(player,totalBids){
if (player.bid === player.tricksWon){
        if (player.bid ===0 && totalBids>13){
            return 30;
        }
        else if (player.bid ===0 && totalBids<13) {
            return 50;
        }
return player.bid*player.bid +10;
}
else{
return Math.abs(player.bid-player.tricksWon)*-10;

}

}
function playerInfo(){
for (let i = 0;i<4;i++ ){
   const playerBid = document.getElementById("bid"+i);
    playerBid.textContent = "הימור:"+ players[i].bid
    const playerWins = document.getElementById("won"+i);
    playerWins.textContent = "לקח: "+ players[i].tricksWon
}
}

shuffle (deck);
const hands = deal(deck);
const testBid = [4,3,2,2];
const players = [];
for (let i = 0; i < 4; i++) {
    players.push({ 
        hand: hands[i],
        tricksWon:0,
        isHuman: i===0,
        bid: testBid[i],
        score: 0

        }
    );
}

let totalBids = 0;
for (const x of players){
    totalBids+= x.bid
    }
const gameType = document.getElementById("game-type");
const bidsDiff =Math.abs(totalBids-13);


if (totalBids > 13) {
    gameType.textContent = "סוג משחקון: OVER "+bidsDiff;
} else {
    gameType.textContent = "סוג משחקון :UNDER " + bidsDiff;
}

playerInfo();
sortHand(players[0].hand);
const tableCards= [null,null,null,null];
let startingPlayer =2;
let trump = "Hearts";
let currentPlayer = startingPlayer;
const handDiv =document.getElementById("hand");
const slot0 = document.getElementById("slot0");
let leadSuit = null;
handDiv.textContent = "";
let cardsPlayed = 0;
let roundsPlayed = 0;
let selectedCard = null;
let myTurn = false;
let currentMinBid= 1;
const trumpDisplay = document.getElementById("trump-display");
trumpDisplay.textContent = "Trump:"+trump;
let currentBid = null
let whoCalled = null
let passSeq = [null,null,null,null]
let firstCaller = Math.floor(Math.random()*4);
let turnCount = 0
let passCount = 0

while (((passCount<4)&&(currentBid === null))||((currentBid !== null)&&(passCount <3))){
const bidder = (firstCaller+turnCount)%4;
turnCount++;
if (passSeq[bidder] !== null){
continue;}
const bid = computerBid(players[bidder].hand,currentBid,currentMinBid);
if (bid === null){
passSeq[bidder]=true;
passCount ++;}
else{
currentBid= bid;
whoCalled = bidder;}
}

if (currentBid!==null){
    if (currentBid.suit === "NoTrump"){
        trump = null;
        }
    else{
        trump = currentBid.suit;
    }
    players[whoCalled].bid = currentBid.tricks;
}

let sumSoFar = currentBid.tricks
for(let k=1;k<4;k++){
let currentCaller = (whoCalled +(4-k))%4;

let declared = estimateTricks(players[currentCaller].hand);
if ((k=== 3)&&(sumSoFar+declared === 13)){
    if (declared >0){
        declared= declared -1
    }
    else{declared = declared +1}
}
players[currentCaller].bid = declared;
sumSoFar +=declared;
}


for (const card of players[0].hand){
    
    const cardImg = document.createElement("img");
    
    cardImg.src = "cards/"+card.suit + "_" +card.value +".png";
    
    cardImg.className = "card";
    
    cardImg.addEventListener("click",function() {
        if (myTurn == true){
            statusP.textContent = "תורך לשחק";
            if (cardImg.classList.contains("selected")){
                const legal = legalCards(players[0].hand,leadSuit)
                if (!legal.includes(card)){
                    statusP.textContent ="אי אפשר לשים את הקלף הזה";
                    return;
                }
                    statusP.textContent = "";
                
                slot0.appendChild(cardImg);
                const index = players[0].hand.indexOf(card);
                players[0].hand.splice(index,1);
                
                tableCards[0]= card;
                cardsPlayed++;
                if (leadSuit == null){
                leadSuit = tableCards[0].suit;
                }
                myTurn = false;
                turnManager();
                }
            else{
                if(selectedCard !== null) {
                    selectedCard.classList.remove("selected");
                
                }
            cardImg.classList.add("selected");
            selectedCard = cardImg;
            };
        
        };
       
    })
    handDiv.appendChild(cardImg);
    
}
const statusP = document.getElementById("game-status");

turnManager();
