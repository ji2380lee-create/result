
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, GameStatus, PlayerType, CardData } from './types';
import { generateDeck } from './constants';
import { getGeminiCommentary } from './services/geminiService';
import Card from './components/Card';
import Bell from './components/Bell';

const App: React.FC = () => {
  const [game, setGame] = useState<GameState>({
    playerDeck: [],
    aiDeck: [],
    playerOpenPile: [],
    aiOpenPile: [],
    turn: PlayerType.Human,
    status: GameStatus.Lobby,
    winner: null,
    message: "할리갈리에 오신 것을 환영합니다!"
  });

  const [isShaking, setIsShaking] = useState(false);
  const [bellTrigger, setBellTrigger] = useState(false);
  const [wKeyPressed, setWKeyPressed] = useState(false);
  const [spaceKeyPressed, setSpaceKeyPressed] = useState(false);

  const gameStateRef = useRef(game);
  useEffect(() => {
    gameStateRef.current = game;
  }, [game]);

  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commentaryCooldownRef = useRef(false);

  const checkFive = useCallback((playerPile: CardData[], aiPile: CardData[]) => {
    const counts: Record<string, number> = {};
    const topCards = [
      playerPile[playerPile.length - 1],
      aiPile[aiPile.length - 1]
    ].filter(Boolean);

    if (topCards.length === 0) return false;

    topCards.forEach(card => {
      counts[card.fruit] = (counts[card.fruit] || 0) + card.count;
    });

    return Object.values(counts).some(count => count === 5);
  }, []);

  const triggerCommentary = async (key: string) => {
    if (commentaryCooldownRef.current) return;
    commentaryCooldownRef.current = true;
    const msg = await getGeminiCommentary(key);
    setGame(prev => ({ ...prev, message: msg }));
    setTimeout(() => { commentaryCooldownRef.current = false; }, 4000);
  };

  const startGame = () => {
    const fullDeck = generateDeck();
    const half = Math.floor(fullDeck.length / 2);
    setGame({
      playerDeck: fullDeck.slice(0, half),
      aiDeck: fullDeck.slice(half),
      playerOpenPile: [],
      aiOpenPile: [],
      turn: PlayerType.Human,
      status: GameStatus.Playing,
      winner: null,
      message: "당신 차례입니다! 'W'를 눌러주세요."
    });
  };

  const handleFlip = useCallback((player: PlayerType) => {
    setGame(prev => {
      if (prev.status !== GameStatus.Playing) return prev;
      if (prev.turn !== player) return prev;

      const isHuman = player === PlayerType.Human;
      const myDeck = isHuman ? prev.playerDeck : prev.aiDeck;
      const otherDeck = isHuman ? prev.aiDeck : prev.playerDeck;
      
      // If I have no cards, I can't flip. (This shouldn't happen with turn logic below)
      if (myDeck.length === 0) return prev;

      // RULE: If a 5 was already on the table and I flip a new card,
      // the opponent missed their chance if they had 0 cards.
      const wasFiveBeforeFlip = checkFive(prev.playerOpenPile, prev.aiOpenPile);
      if (wasFiveBeforeFlip && otherDeck.length === 0 && prev.playerOpenPile.length === 0 && prev.aiOpenPile.length === 0) {
          // This is a special edge case, usually we check after flip
      }

      const newCard = myDeck[0];
      const newMyDeck = myDeck.slice(1);
      const newOpenPile = [...(isHuman ? prev.playerOpenPile : prev.aiOpenPile), newCard];

      // Determine next turn: If opponent has cards, they go. Otherwise, I go again.
      let nextTurn = isHuman ? PlayerType.AI : PlayerType.Human;
      if (otherDeck.length === 0) {
        nextTurn = player; // Keep turn if opponent is out of cards
      }

      // Check if opponent just lost because they had 0 and a 5 was skipped
      if (wasFiveBeforeFlip && otherDeck.length === 0) {
        return {
          ...prev,
          status: GameStatus.GameOver,
          winner: player,
          message: `${isHuman ? 'AI' : '당신'}가 5를 놓쳤습니다! 게임 종료.`
        };
      }

      return {
        ...prev,
        [isHuman ? 'playerDeck' : 'aiDeck']: newMyDeck,
        [isHuman ? 'playerOpenPile' : 'aiOpenPile']: newOpenPile,
        turn: nextTurn,
        message: otherDeck.length === 0 
          ? `${isHuman ? 'AI' : '플레이어'}의 카드가 없습니다! 계속 뒤집으세요!`
          : (isHuman ? "AI가 생각 중..." : "카드를 뒤집으세요!")
      };
    });
  }, [checkFive]);

  const handleBell = useCallback((ringer: PlayerType) => {
    let wasFive = false;
    let tableEmpty = false;
    let gameOver = false;
    let winner: PlayerType | null = null;

    setGame(prev => {
      if (prev.status !== GameStatus.Playing) return prev;

      tableEmpty = prev.playerOpenPile.length === 0 && prev.aiOpenPile.length === 0;
      wasFive = checkFive(prev.playerOpenPile, prev.aiOpenPile);
      
      if (tableEmpty) return { ...prev, message: "이미 카드가 없습니다!" };

      const isHumanRinger = ringer === PlayerType.Human;
      const ringerDeck = isHumanRinger ? prev.playerDeck : prev.aiDeck;
      const otherDeck = isHumanRinger ? prev.aiDeck : prev.playerDeck;

      if (wasFive) {
        const allTableCards = [...prev.playerOpenPile, ...prev.aiOpenPile];
        const newRingerDeck = [...ringerDeck, ...allTableCards];
        
        // If someone with 5 cards took the pile, check if the other person is now fully out
        if (otherDeck.length === 0) {
          gameOver = true;
          winner = ringer;
        }

        return {
          ...prev,
          [isHumanRinger ? 'playerDeck' : 'aiDeck']: newRingerDeck,
          playerOpenPile: [],
          aiOpenPile: [],
          status: gameOver ? GameStatus.GameOver : GameStatus.Playing,
          winner: winner,
          message: isHumanRinger ? "나이스! 위기를 탈출했습니다!" : "AI가 더 빨랐네요!"
        };
      } else {
        // Penalty: Pay one card to the other player
        if (ringerDeck.length === 0) {
          // Can't pay penalty? Instant loss.
          gameOver = true;
          winner = isHumanRinger ? PlayerType.AI : PlayerType.Human;
          return {
            ...prev,
            status: GameStatus.GameOver,
            winner: winner,
            message: "벌칙 카드가 없어 패배하셨습니다!"
          };
        }

        const cardToGive = ringerDeck[0];
        const newRingerDeck = ringerDeck.slice(1);
        const newOtherDeck = [...otherDeck, cardToGive];

        return {
          ...prev,
          [isHumanRinger ? 'playerDeck' : 'aiDeck']: newRingerDeck,
          [isHumanRinger ? 'aiDeck' : 'playerDeck']: newOtherDeck,
          message: isHumanRinger ? "앗, 5개가 아닙니다! 벌칙 카드!" : "AI의 실수입니다!"
        };
      }
    });

    if (!tableEmpty && !gameOver) {
      if (wasFive) {
        triggerCommentary(ringer === PlayerType.Human ? "user_win_round" : "ai_win_round");
      } else {
        if (ringer === PlayerType.Human) {
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 400);
        }
        triggerCommentary(ringer === PlayerType.Human ? "user_mistake" : "ai_mistake");
      }
    }
  }, [checkFive]);

  useEffect(() => {
    if (game.status !== GameStatus.Playing) return;

    if (game.turn === PlayerType.AI) {
      const flipDelay = 1000 + Math.random() * 1000;
      aiTimerRef.current = setTimeout(() => {
        handleFlip(PlayerType.AI);
      }, flipDelay);
    }

    if (checkFive(game.playerOpenPile, game.aiOpenPile)) {
      const baseReaction = game.aiDeck.length < 5 ? 400 : 700;
      const reaction = baseReaction + Math.random() * 700;
      
      const bellTimer = setTimeout(() => {
        const currentPiles = [gameStateRef.current.playerOpenPile, gameStateRef.current.aiOpenPile];
        if (checkFive(currentPiles[0], currentPiles[1]) && gameStateRef.current.status === GameStatus.Playing) {
          handleBell(PlayerType.AI);
        }
      }, reaction);
      return () => clearTimeout(bellTimer);
    }

    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    };
  }, [game.turn, game.status, game.playerOpenPile.length, game.aiOpenPile.length, handleBell, handleFlip, checkFive]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current.status !== GameStatus.Playing) return;
      
      if (e.key.toLowerCase() === 'w') {
        setWKeyPressed(true);
        handleFlip(PlayerType.Human);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setSpaceKeyPressed(true);
        setBellTrigger(prev => !prev);
        handleBell(PlayerType.Human);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'w') setWKeyPressed(false);
      if (e.code === 'Space') setSpaceKeyPressed(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleBell, handleFlip]);

  return (
    <div className={`min-h-screen flex flex-col items-center p-6 transition-transform duration-100 ${isShaking ? 'animate-shake' : ''}`}>
      
      {/* HUD Header */}
      <div className="w-full max-w-6xl flex justify-between items-center z-10 mb-8">
        <div className="flex flex-col gap-1 text-white">
          <h1 className="text-3xl md:text-5xl font-black text-yellow-400 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] italic tracking-tight">
            HALLI GALLI <span className="text-white not-italic font-light opacity-50 text-xl">GEMINI</span>
          </h1>
          <div className="flex gap-2">
             <div className="bg-black/40 px-3 py-1 rounded-full border border-white/10 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${game.turn === PlayerType.Human ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
                <span className="text-[10px] uppercase font-bold text-white/70">Player Turn</span>
             </div>
          </div>
        </div>

        <div className="bg-black/60 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20 shadow-2xl max-w-[250px] md:max-w-md">
           <p className="text-sm md:text-lg font-semibold text-center text-yellow-50">{game.message}</p>
        </div>
      </div>

      {game.status === GameStatus.Lobby ? (
        <div className="flex flex-col items-center gap-8 z-10 flex-1 justify-center">
          <div className="relative group cursor-pointer" onClick={startGame}>
            <div className="absolute -inset-4 bg-yellow-400/20 blur-xl rounded-full group-hover:bg-yellow-400/40 transition-all"></div>
            <Card isBack countInStack={20} className="scale-110 rotate-[-5deg]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center">
               <span className="bg-white text-black font-black px-4 py-2 rounded-lg shadow-xl text-xl uppercase tracking-widest">START</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-black/30 p-4 rounded-xl border border-white/5">
              <div className="text-2xl mb-1 text-white font-bold tracking-widest uppercase">W</div>
              <div className="text-[10px] text-white/50 font-bold uppercase">Card Flip</div>
            </div>
            <div className="bg-black/30 p-4 rounded-xl border border-white/5">
              <div className="text-2xl mb-1 text-white font-bold tracking-widest uppercase">Space</div>
              <div className="text-[10px] text-white/50 font-bold uppercase">Bell Ring</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-7xl flex flex-col md:flex-row gap-8 items-center flex-1 justify-between z-10 px-4">
          
          <div className="flex-1 flex flex-col items-center gap-6 order-2 md:order-1">
            <div className="flex items-center gap-4 bg-black/20 px-6 py-3 rounded-full border border-white/5 w-fit shadow-xl">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${game.turn === PlayerType.AI ? 'bg-indigo-600 ring-4 ring-indigo-400 animate-pulse' : 'bg-gray-700'}`}>
                <i className="fas fa-robot"></i>
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase text-indigo-300 font-bold tracking-wider">Gemini AI</div>
                <div className="text-xl font-black text-white">DECK: {game.aiDeck.length}</div>
              </div>
            </div>
            
            <div className="flex flex-row items-center gap-6">
              <Card isBack countInStack={game.aiDeck.length} className={`opacity-40 scale-90 -rotate-3 ${game.aiDeck.length === 0 ? 'grayscale contrast-50' : ''}`} />
              <div className="relative">
                 {game.aiOpenPile.length > 1 && (
                   <Card card={game.aiOpenPile[game.aiOpenPile.length - 2]} className="absolute -z-10 top-1 -left-1 opacity-20 rotate-[-2deg]" />
                 )}
                 <Card card={game.aiOpenPile[game.aiOpenPile.length - 1] || null} />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center px-4 order-1 md:order-2">
            <div className="relative scale-125 md:scale-150 py-12">
              <Bell 
                active={game.status === GameStatus.Playing} 
                onRing={() => handleBell(PlayerType.Human)} 
                externalTrigger={bellTrigger}
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center gap-6 order-3">
            <div className="flex flex-row items-center gap-6">
              <div className="relative">
                 {game.playerOpenPile.length > 1 && (
                   <Card card={game.playerOpenPile[game.playerOpenPile.length - 2]} className="absolute -z-10 top-1 -right-1 opacity-20 rotate-[2deg]" />
                 )}
                 <Card card={game.playerOpenPile[game.playerOpenPile.length - 1] || null} />
              </div>
              <div 
                className={`relative cursor-pointer transition-transform ${wKeyPressed ? 'scale-95' : 'hover:scale-105'} ${game.playerDeck.length === 0 ? 'pointer-events-none' : ''}`}
                onClick={() => handleFlip(PlayerType.Human)}
              >
                <Card isBack countInStack={game.playerDeck.length} className={`${game.turn === PlayerType.Human && game.playerDeck.length > 0 ? 'ring-4 ring-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.5)]' : 'opacity-60'} rotate-3 ${game.playerDeck.length === 0 ? 'grayscale contrast-50' : ''}`} />
                <div className={`absolute -top-4 -right-4 w-12 h-12 rounded-2xl flex items-center justify-center font-black border-2 transition-all shadow-lg ${wKeyPressed ? 'bg-yellow-400 text-black border-yellow-200 scale-125' : 'bg-black text-white border-white/20'} ${game.playerDeck.length === 0 ? 'opacity-0' : ''}`}>W</div>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-black/20 px-6 py-3 rounded-full border border-white/5 w-fit shadow-xl">
              <div className="text-right">
                <div className="text-[10px] uppercase text-emerald-300 font-bold tracking-wider">Champion (You)</div>
                <div className="text-xl font-black text-white">DECK: {game.playerDeck.length}</div>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${game.turn === PlayerType.Human ? 'bg-emerald-600 ring-4 ring-emerald-400 animate-pulse' : 'bg-gray-700'}`}>
                <i className="fas fa-user"></i>
              </div>
            </div>
          </div>
        </div>
      )}

      {game.status === GameStatus.GameOver && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center backdrop-blur-md p-6">
          <div className="bg-gradient-to-b from-gray-800 to-black border-2 border-yellow-500/50 rounded-[2.5rem] p-10 max-w-md w-full text-center shadow-[0_0_100px_rgba(234,179,8,0.2)] text-white">
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-5xl shadow-inner ${game.winner === PlayerType.Human ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white'}`}>
              <i className={game.winner === PlayerType.Human ? 'fas fa-trophy' : 'fas fa-heart-broken'}></i>
            </div>
            <h2 className="text-5xl font-black mb-2 italic tracking-tighter">
              {game.winner === PlayerType.Human ? 'WINNER!' : 'GAME OVER'}
            </h2>
            <p className="text-gray-400 mb-10 text-lg">
              {game.message}
            </p>
            <button 
              onClick={() => setGame(prev => ({ ...prev, status: GameStatus.Lobby }))}
              className="w-full py-5 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-2xl transition-all active:scale-95 shadow-[0_10px_0_rgb(161,98,7)] hover:shadow-[0_8px_0_rgb(161,98,7)] translate-y-[-2px] active:translate-y-[2px]"
            >
              다시 시작하기
            </button>
          </div>
        </div>
      )}

      <div className="z-10 text-[10px] uppercase tracking-[0.3em] text-white/30 font-bold flex gap-12 mt-8 mb-4">
         <span className={`transition-opacity ${wKeyPressed ? 'text-yellow-400 opacity-100' : 'opacity-60'}`}>[W] FLIP CARD</span>
         <span className={`transition-opacity ${spaceKeyPressed ? 'text-yellow-400 opacity-100' : 'opacity-60'}`}>[SPACE] RING BELL</span>
      </div>
    </div>
  );
};

export default App;
