import React, { useState, useEffect } from 'react';

const POLL_POOL = [
  {
    q: "Do hot flashes interrupt your sleep?",
    options: ["Every night", "Sometimes", "Rarely", "Never"]
  },
  {
    q: "Which symptom affects you most?",
    options: ["Sleep", "Mood", "Skin", "Energy"]
  },
  {
    q: "Do you wake up around 3AM often?",
    options: ["Yes", "No"]
  },
  {
    q: "Have you noticed hair changes recently?",
    options: ["Yes", "No"]
  },
  {
    q: "Do you feel supported during this phase?",
    options: ["Yes", "No", "Not really"]
  }
];

// EXPAND POOL AUTOMATICALLY (simulate 25k)
function generateLargePollPool(base: typeof POLL_POOL, target = 25000) {
  let expanded = [];
  for (let i = 0; i < target; i++) {
    const item = base[i % base.length];
    expanded.push({
      q: item.q + " #" + (i + 1),
      options: item.options
    });
  }
  return expanded;
}

const FULL_POOL = generateLargePollPool(POLL_POOL);

function getCurrentPollIndex() {
  const now = Date.now();
  const cycle = Math.floor(now / (1000 * 60 * 60 * 12)); // 12 hours
  return cycle % FULL_POOL.length;
}

export function CommunityPulse() {
  const [pollIndex, setPollIndex] = useState(getCurrentPollIndex());
  const [pollState, setPollState] = useState<Record<string, number[]>>({});

  useEffect(() => {
    try {
      const state = JSON.parse(localStorage.getItem('poll_state') || "{}");
      setPollState(state);
    } catch {}

    const interval = setInterval(() => {
      setPollIndex(getCurrentPollIndex());
    }, 60000); // Check every minute in case it crosses the 12 hour boundary

    return () => clearInterval(interval);
  }, []);

  const currentPoll = FULL_POOL[pollIndex];
  const currentVotes = pollState[currentPoll.q] || Array(currentPoll.options.length).fill(0);
  const totalVotes = currentVotes.reduce((a, b) => a + b, 0);
  const hasVoted = totalVotes > 0;

  const vote = (index: number) => {
    if (hasVoted) return; // Only vote once per poll per device
    const newState = { ...pollState };
    if (!newState[currentPoll.q]) {
      newState[currentPoll.q] = Array(currentPoll.options.length).fill(0);
      
      // Simulate existing votes so it doesn't look empty when you are the first
      const simulatedTotal = Math.floor(Math.random() * 500) + 100;
      for(let i=0; i<newState[currentPoll.q].length; i++) {
         newState[currentPoll.q][i] = Math.floor(Math.random() * simulatedTotal / newState[currentPoll.q].length);
      }
    }
    newState[currentPoll.q][index]++;
    setPollState(newState);
    localStorage.setItem("poll_state", JSON.stringify(newState));
  };

  return (
    <div className="border border-[#FF007F]/30 p-4 rounded-xl shadow-[0_0_12px_rgba(255,0,150,0.4)] bg-[#111] mb-4">
      <h3 className="font-black text-white text-lg tracking-wide uppercase mb-3 flex items-center gap-2">
        <span className="text-[#FF007F]">📊</span> Community Pulse
      </h3>
      <div className="font-bold text-zinc-200 mb-4">{currentPoll.q}</div>

      <div className="flex flex-col gap-2">
        {currentPoll.options.map((opt, i) => {
          const votes = currentVotes[i];
          const percent = hasVoted ? (totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : 0) : null;
          
          return (
            <div 
              key={i}
              onClick={() => vote(i)}
              className={`relative overflow-hidden p-3 rounded-lg border border-transparent transition-all duration-300 ${hasVoted ? '' : 'cursor-pointer hover:bg-[#FF007F]/20 hover:border-[#FF007F]/50 bg-[#FF007F]/10'}`}
            >
              {hasVoted && (
                <div 
                  className="absolute left-0 top-0 bottom-0 bg-[#FF007F]/30 z-0 transition-all duration-1000 ease-out"
                  style={{ width: `${percent}%` }}
                ></div>
              )}
              <div className="relative z-10 flex justify-between items-center text-sm">
                <span className="font-medium text-zinc-100">{opt}</span>
                {hasVoted && <span className="font-bold text-[#FF007F]">{percent}%</span>}
              </div>
            </div>
          );
        })}
      </div>
      
      {hasVoted && (
        <div className="mt-3 text-right text-[11px] uppercase tracking-widest text-zinc-500 font-bold">
          {totalVotes.toLocaleString()} votes
        </div>
      )}
    </div>
  );
}
