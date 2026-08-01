"use client"

import { useState, useEffect } from 'react'
import { Trophy, Sword, Heart, Briefcase, Brain, Zap, Lock, Crown, Sparkles, Flame, Target, Award, Users, ShoppingBag, Star, Shield, DollarSign, Wallet, TrendingUp, Clock, BookOpen, X } from 'lucide-react'

export default function LifeHunter() {
  const [userLevel, setUserLevel] = useState(0)
  const [userXP, setUserXP] = useState(0)
  const [xpToNextLevel, setXpToNextLevel] = useState(50) // 50 XP for Novice → Level 1
  const [gold, setGold] = useState(50)
  const [streak, setStreak] = useState(0)
  const [totalEarnings, setTotalEarnings] = useState(0)
  
  // Calculate current reward based on user's next level
  const nextLevel = userLevel + 1
  const currentReward = nextLevel >= 31 ? 10 : 
                       nextLevel >= 21 ? 5 :
                       nextLevel >= 11 ? 3 :
                       nextLevel >= 6 ? 2 : 1
  const [pendingWithdrawal, setPendingWithdrawal] = useState(0)
  const [missedQuestPenalty, setMissedQuestPenalty] = useState(0)
  const [lastQuestDate, setLastQuestDate] = useState<string | null>(null)
  const [stats, setStats] = useState({
    strength: 5,
    charisma: 5,
    intelligence: 5,
    resilience: 5,
    vitality: 5
  })
  const [dailyQuests, setDailyQuests] = useState<Quest[]>([
    { 
      id: 1, 
      title: "Morning Workout", 
      category: "Physical", 
      xp: 50, 
      gold: 10, 
      completed: false, 
      icon: Sword,
      description: "Complete a 15-minute morning workout routine:\n• 20 push-ups\n• 30 sit-ups\n• 1 minute plank\n• 10 jumping jacks\n• 5 squats\n\nTrack your time and reps for maximum XP gain."
    },
    { 
      id: 2, 
      title: "Network with 1 person", 
      category: "Social", 
      xp: 40, 
      gold: 8, 
      completed: false, 
      icon: Users,
      description: "Connect with someone new today:\n• Send a meaningful message to a LinkedIn connection\n• Have a conversation with someone new\n• Reach out to an old friend\n• Join a community discussion\n\nFocus on genuine connection, not just transaction."
    },
    { 
      id: 3, 
      title: "Learn a new skill", 
      category: "Professional", 
      xp: 60, 
      gold: 12, 
      completed: false, 
      icon: Briefcase,
      description: "Spend 30 minutes learning something new:\n• Watch a tutorial on YouTube\n• Read an article in your field\n• Practice a new software tool\n• Learn a few phrases in a new language\n• Try a new coding concept\n\nDocument what you learned for bonus XP."
    },
  ])
  const [notifications, setNotifications] = useState<{message: string, type: 'success' | 'levelup' | 'achievement'}[]>([])
  const [showLoot, setShowLoot] = useState(false)
  const [lootReward, setLootReward] = useState<{type: string, amount: number, rarity: string} | null>(null)
  const [expandedQuest, setExpandedQuest] = useState<number | null>(null)
  const [showPenaltyModal, setShowPenaltyModal] = useState(false)
  const [timeUntilPenalty, setTimeUntilPenalty] = useState<number>(24 * 60 * 60 * 1000) // 24 hours in ms
  const [questStartTime] = useState<number>(7) // 7 AM
  const [questEndTime] = useState<number>(22) // 10 PM
  const [isQuestHours, setIsQuestHours] = useState(false)
  const [levelsToday, setLevelsToday] = useState(0)
  const [lastLevelDate, setLastLevelDate] = useState<string | null>(null)
  const [showRules, setShowRules] = useState(false)

  interface Quest {
    id: number
    title: string
    category: string
    xp: number
    gold: number
    completed: boolean
    icon: any
    description: string
  }

  const addNotification = (message: string, type: 'success' | 'levelup' | 'achievement') => {
    setNotifications(prev => [...prev, { message, type }])
    setTimeout(() => {
      setNotifications(prev => prev.slice(1))
    }, 3000)
  }

  const completeQuest = (questId: number) => {
    const quest = dailyQuests.find((q: Quest) => q.id === questId)
    if (!quest || quest.completed) return

    // Check if current time is within quest hours
    if (!isQuestHours) {
      addNotification('Quests only available between 7:00 AM - 10:00 PM', 'achievement')
      return
    }

    setDailyQuests(prev => prev.map(q => 
      q.id === questId ? { ...q, completed: true } : q
    ))

    // Update last quest date (start timer on first quest completion)
    if (!lastQuestDate) {
      setLastQuestDate(new Date().toISOString())
    } else {
      setLastQuestDate(new Date().toISOString())
    }

    // Add XP and Gold
    setUserXP(prev => prev + quest.xp)
    setGold(prev => prev + quest.gold)
    addNotification(`+${quest.xp} XP, +${quest.gold} Gold`, 'success')

    // Random loot chance
    if (Math.random() > 0.7) {
      const rarities = ['common', 'rare', 'epic', 'legendary']
      const rarity = rarities[Math.floor(Math.random() * rarities.length)]
      const amounts = { common: 5, rare: 15, epic: 30, legendary: 50 }
      setLootReward({ type: 'Gold', amount: amounts[rarity as keyof typeof amounts], rarity })
      setShowLoot(true)
    }

    // Update relevant stat
    const statMap: Record<string, keyof typeof stats> = {
      'Physical': 'strength',
      'Social': 'charisma',
      'Professional': 'intelligence',
      'Mental': 'resilience',
      'Health': 'vitality'
    }
    const statToUpdate = statMap[quest.category]
    if (statToUpdate) {
      setStats(prev => ({
        ...prev,
        [statToUpdate]: prev[statToUpdate] + 1
      }))
    }
  }

  useEffect(() => {
    if (userXP >= xpToNextLevel) {
      const today = new Date().toDateString()
      const newLevel = userLevel + 1
      
      // Check if user can level up (1 level per day until level 31)
      // Skip daily limit check for first level-up (Novice to Level 1)
      if (newLevel > 1 && newLevel < 31) {
        if (lastLevelDate === today && levelsToday >= 1) {
          // Already leveled up today, cap XP at current level requirement
          setUserXP(xpToNextLevel - 1)
          addNotification('Daily level limit reached. Complete quests tomorrow to level up!', 'achievement')
          return
        }
      }
      
      // Debug logging
      console.log('Leveling up:', { userLevel, newLevel, userXP, xpToNextLevel })
      
      // Calculate reward based on the level being completed
      let rewardAmount = 1
      if (newLevel >= 31) rewardAmount = 10
      else if (newLevel >= 21) rewardAmount = 5
      else if (newLevel >= 11) rewardAmount = 3
      else if (newLevel >= 6) rewardAmount = 2
      
      setTotalEarnings(prev => prev + rewardAmount)
      
      setUserLevel(newLevel)
      setUserXP(userXP - xpToNextLevel)
      
      // Scale XP requirements: easier first level, then normal scaling
      if (newLevel === 1) {
        setXpToNextLevel(100) // Normal requirement after first level
      } else {
        setXpToNextLevel(Math.floor(xpToNextLevel * 1.5))
      }
      
      // Update daily level tracking (don't count first level from 0 to 1)
      if (newLevel > 0) {
        if (lastLevelDate !== today) {
          setLevelsToday(1)
          setLastLevelDate(today)
        } else {
          setLevelsToday(prev => prev + 1)
        }
      }
      
      const multiLevelMsg = newLevel >= 31 ? ' (Multi-level bonus active!)' : ''
      addNotification(`LEVEL UP! Now Level ${newLevel}${multiLevelMsg} - +$${rewardAmount} earned!`, 'levelup')
    }
  }, [userXP, xpToNextLevel, userLevel, lastLevelDate, levelsToday])

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: 'bg-gray-500',
      rare: 'bg-blue-500', 
      epic: 'bg-purple-500',
      legendary: 'bg-yellow-500'
    }
    return colors[rarity as keyof typeof colors] || 'bg-gray-500'
  }

  const checkMissedQuests = () => {
    if (lastQuestDate) {
      const lastDate = new Date(lastQuestDate)
      const now = new Date()
      const currentHour = now.getHours()
      
      // If it's past 10 PM and last quest was before today's 7 AM
      if (currentHour >= questEndTime) {
        const todayStart = new Date(now)
        todayStart.setHours(questStartTime, 0, 0, 0)
        
        if (lastDate < todayStart) {
          const penaltyAmount = Math.floor(totalEarnings * 0.15) // 15% penalty
          if (penaltyAmount > 0) {
            setTotalEarnings(prev => prev - penaltyAmount)
            setMissedQuestPenalty(penaltyAmount)
            setShowPenaltyModal(true)
            addNotification(`Quest missed! -$${penaltyAmount.toFixed(2)} penalty applied`, 'achievement')
          }
        }
      }
    }
  }

  // Check for missed quests on component mount
  useEffect(() => {
    checkMissedQuests()
    
    // Initialize last quest date if not set
    if (!lastQuestDate) {
      setLastQuestDate(new Date().toISOString())
    }
  }, [])

  // Check if current time is within quest hours (7 AM - 10 PM)
  useEffect(() => {
    const checkQuestHours = () => {
      const now = new Date()
      const currentHour = now.getHours()
      const inQuestHours = currentHour >= questStartTime && currentHour < questEndTime
      setIsQuestHours(inQuestHours)
    }

    checkQuestHours()
    const interval = setInterval(checkQuestHours, 60000) // Check every minute

    return () => clearInterval(interval)
  }, [questStartTime, questEndTime])

  // Countdown timer for quest hours
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date()
      const currentHour = now.getHours()
      
      let targetTime: Date

      if (isQuestHours) {
        // Counting down to 10 PM (end of quest hours)
        targetTime = new Date(now)
        targetTime.setHours(questEndTime, 0, 0, 0)
      } else {
        // Counting down to 7 AM (start of quest hours)
        targetTime = new Date(now)
        if (currentHour >= questEndTime) {
          // It's after 10 PM, next quest period is tomorrow 7 AM
          targetTime.setDate(targetTime.getDate() + 1)
        }
        targetTime.setHours(questStartTime, 0, 0, 0)
      }

      const timeDiff = targetTime.getTime() - now.getTime()

      if (timeDiff <= 0) {
        setTimeUntilPenalty(0)
      } else {
        setTimeUntilPenalty(timeDiff)
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [isQuestHours, questStartTime, questEndTime])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-purple-500/30 bg-black/50 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Life Hunter</h1>
              <p className="text-sm text-purple-300">{userLevel === 0 ? 'Novice' : `Level ${userLevel} Hunter`}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <span className="font-semibold">{streak} Day Streak</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <span className="font-semibold">{gold} Gold</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              <span className="font-semibold">${totalEarnings.toFixed(2)}</span>
            </div>
            <button 
              onClick={() => setShowRules(true)}
              className="flex items-center gap-2 px-3 py-1 bg-purple-500/20 rounded-lg hover:bg-purple-500/30 transition"
            >
              <BookOpen className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300">Rules</span>
            </button>
          </div>
        </div>
      </header>

      {/* Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2">
        {notifications.map((notif, i) => (
          <div key={i} className={`px-4 py-3 rounded-lg bg-black/80 backdrop-blur border ${
            notif.type === 'levelup' ? 'border-yellow-500 text-yellow-400' :
            notif.type === 'achievement' ? 'border-purple-500 text-purple-400' :
            'border-green-500 text-green-400'
          }`}>
            {notif.message}
          </div>
        ))}
      </div>

      {/* Loot Modal */}
      {showLoot && lootReward && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-2xl border-2 border-purple-500 text-center max-w-md">
            <Sparkles className="w-16 h-16 mx-auto mb-4 text-yellow-400 animate-pulse" />
            <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              {lootReward.rarity.toUpperCase()} REWARD!
            </h2>
            <p className="text-xl mb-4">+{lootReward.amount} {lootReward.type}</p>
            <button 
              onClick={() => setShowLoot(false)}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:opacity-90 transition"
            >
              CLAIM
            </button>
          </div>
        </div>
      )}

      {/* Penalty Modal */}
      {showPenaltyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-red-900/50 to-slate-900 p-8 rounded-2xl border-2 border-red-500 text-center max-w-md">
            <Flame className="w-16 h-16 mx-auto mb-4 text-red-400 animate-pulse" />
            <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              QUEST MISSED!
            </h2>
            <p className="text-lg mb-2">Daily quest completion required</p>
            <p className="text-2xl font-bold text-red-400 mb-4">-${missedQuestPenalty.toFixed(2)} Penalty Applied</p>
            <p className="text-sm text-slate-300 mb-6">
              Complete your daily quests between 7:00 AM - 10:00 PM to avoid penalties.<br/>
              Like Solo Leveling, consistency is mandatory.
            </p>
            <button 
              onClick={() => setShowPenaltyModal(false)}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg font-semibold hover:opacity-90 transition"
            >
              ACCEPT PENALTY
            </button>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {showRules && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-2xl border-2 border-purple-500 max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-purple-400" />
                Hunter Rules
              </h2>
              <button 
                onClick={() => setShowRules(false)}
                className="p-2 hover:bg-purple-500/20 rounded-lg transition"
              >
                <X className="w-5 h-5 text-purple-400" />
              </button>
            </div>
            
            <div className="space-y-6 text-sm">
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                <h3 className="font-bold text-purple-300 mb-2">⚔️ Leveling Rules</h3>
                <ul className="space-y-2 text-slate-300">
                  <li>• Start as <strong>Novice</strong>, become Level 1 Hunter with your first quest</li>
                  <li>• <strong>1 level per day</strong> until Level 31</li>
                  <li>• After Level 31, you can level up multiple times per day</li>
                  <li>• XP caps at current level requirement until next day</li>
                  <li>• Plan your quest completion to maximize progression</li>
                </ul>
              </div>

              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <h3 className="font-bold text-green-300 mb-2">💰 Money Rewards</h3>
                <ul className="space-y-2 text-slate-300">
                  <li>• Levels 1-5: <strong>$1 per level</strong></li>
                  <li>• Levels 6-10: <strong>$2 per level</strong></li>
                  <li>• Levels 11-20: <strong>$3 per level</strong></li>
                  <li>• Levels 21-30: <strong>$5 per level</strong></li>
                  <li>• Levels 31+: <strong>$10 per level</strong></li>
                </ul>
              </div>

              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <h3 className="font-bold text-red-300 mb-2">⚠️ Penalties</h3>
                <ul className="space-y-2 text-slate-300">
                  <li>• Quest hours: <strong>7:00 AM - 10:00 PM</strong></li>
                  <li>• Complete at least one quest daily during quest hours</li>
                  <li>• Missing a day = <strong>15% earnings penalty</strong></li>
                  <li>• Like Solo Leveling, consistency is mandatory</li>
                </ul>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <h3 className="font-bold text-blue-300 mb-2">🎯 Quest System</h3>
                <ul className="space-y-2 text-slate-300">
                  <li>• Complete daily quests across Physical, Social, Professional categories</li>
                  <li>• Earn XP, Gold, and random loot rewards</li>
                  <li>• Click "View Details" for specific quest instructions</li>
                  <li>• Build all 5 stats: Strength, Charisma, Intelligence, Resilience, Vitality</li>
                </ul>
              </div>

              <div className="text-center text-purple-300 pt-4 border-t border-purple-500/20">
                <p className="font-semibold">Become the ultimate Life Hunter! 🏆</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          {[
            { name: 'Strength', value: stats.strength, icon: Sword, color: 'from-red-500 to-orange-500' },
            { name: 'Charisma', value: stats.charisma, icon: Heart, color: 'from-pink-500 to-rose-500' },
            { name: 'Intelligence', value: stats.intelligence, icon: Brain, color: 'from-blue-500 to-cyan-500' },
            { name: 'Resilience', value: stats.resilience, icon: Shield, color: 'from-green-500 to-emerald-500' },
            { name: 'Vitality', value: stats.vitality, icon: Zap, color: 'from-yellow-500 to-amber-500' },
          ].map((stat) => (
            <div key={stat.name} className="bg-black/50 backdrop-blur rounded-xl p-4 border border-purple-500/30">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-5 h-5 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
                <span className="text-sm text-purple-300">{stat.name}</span>
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* XP Progress */}
        <div className="bg-black/50 backdrop-blur rounded-xl p-6 mb-8 border border-purple-500/30">
          <div className="flex justify-between items-center mb-3">
            <span className="text-lg font-semibold">{userLevel === 0 ? 'Novice' : `Level ${userLevel}`}</span>
            <span className="text-purple-300">{userXP} / {xpToNextLevel} XP</span>
          </div>
          <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
              style={{ width: `${(userXP / xpToNextLevel) * 100}%` }}
            />
          </div>
          {userLevel === 0 && (
            <p className="text-xs text-purple-300 mt-2 text-center">
              Complete your first quest to become a Level 1 Hunter!
            </p>
          )}
        </div>

        {/* Real Money Rewards */}
        <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 backdrop-blur rounded-xl p-6 mb-8 border border-green-500/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-green-400" />
              Real Money Rewards
            </h2>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-400">${totalEarnings.toFixed(2)}</p>
              <p className="text-xs text-green-300">Total Earned</p>
            </div>
          </div>
          
          {userLevel === 0 && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-4">
              <p className="text-sm text-yellow-400 text-center">
                🎯 Complete your first quest to become a Level 1 Hunter and earn $1!
              </p>
            </div>
          )}
          
          {missedQuestPenalty > 0 && (
            <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-3 mb-4">
              <p className="text-sm text-red-400 flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Recent penalty: -${missedQuestPenalty.toFixed(2)}
              </p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-black/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold">You Earn</span>
              </div>
              <p className="text-2xl font-bold text-green-400">${currentReward}</p>
              <p className="text-xs text-green-300">for each level up</p>
            </div>
            <div className="bg-black/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-sm font-semibold">Next Bonus</span>
              </div>
              <p className="text-lg font-bold text-green-400">
                {userLevel < 5 ? "Level 5: $2 per level" : 
                 userLevel < 10 ? "Level 10: $3 per level" :
                 userLevel < 20 ? "Level 20: $5 per level" :
                 userLevel < 30 ? "Level 30: $10 per level" : "Max reached!"}
              </p>
            </div>
          </div>

          <div className="text-xs text-green-300 space-y-1">
            <p>💰 Levels 1-5: <strong>$1 per level</strong></p>
            <p>💰 Levels 6-10: <strong>$2 per level</strong></p>
            <p>💰 Levels 11-20: <strong>$3 per level</strong></p>
            <p>💰 Levels 21-30: <strong>$5 per level</strong></p>
            <p>💰 Levels 31+: <strong>$10 per level</strong></p>
          </div>

          {userLevel < 31 && (
            <div className="mt-4 pt-4 border-t border-green-500/20">
              <p className="text-xs text-purple-300">
                ⚔️ <strong>1 level per day</strong> until Level 31
              </p>
              <p className="text-xs text-purple-300">
                🚀 After Level 31: Multi-level bonus activated!
              </p>
            </div>
          )}



          {lastQuestDate && (
            <div className="mt-4 pt-4 border-t border-green-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-green-300">
                  Quest Hours: 7:00 AM - 10:00 PM
                </span>
                <span className={`text-xs font-semibold ${isQuestHours ? 'text-green-400' : 'text-red-400'}`}>
                  {isQuestHours ? '🟢 Active' : '🔴 Inactive'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-green-300 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {isQuestHours ? 'Time until quests end:' : 'Time until quests start:'}
                </span>
                <span className="text-sm font-semibold text-yellow-400">
                  {Math.floor(timeUntilPenalty / (1000 * 60 * 60))}h {Math.floor((timeUntilPenalty % (1000 * 60 * 60)) / (1000 * 60))}m {Math.floor((timeUntilPenalty % (1000 * 60)) / 1000)}s
                </span>
              </div>
              <p className="text-xs text-red-300 mt-1">
                ⚠️ Complete a quest between 7:00 AM - 10:00 PM or lose 15% of your money
              </p>
            </div>
          )}
        </div>

        {/* Daily Quests */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Target className="w-6 h-6 text-purple-400" />
            Daily Quests
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dailyQuests.map((quest) => (
              <div 
                key={quest.id}
                className={`bg-black/50 backdrop-blur rounded-xl p-6 border transition-all ${
                  quest.completed 
                    ? 'border-green-500/50 opacity-60' 
                    : 'border-purple-500/30 hover:border-purple-500'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                    <quest.icon className="w-6 h-6 text-purple-400" />
                  </div>
                  {quest.completed && (
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
                <h3 className="font-semibold mb-1">{quest.title}</h3>
                <p className="text-sm text-purple-300 mb-3">{quest.category}</p>
                
                {/* Expandable Details */}
                <button 
                  onClick={() => setExpandedQuest(expandedQuest === quest.id ? null : quest.id)}
                  className="text-xs text-purple-400 hover:text-purple-300 mb-3 flex items-center gap-1"
                >
                  {expandedQuest === quest.id ? '▼ Hide Details' : '▶ View Details'}
                </button>
                
                {expandedQuest === quest.id && (
                  <div className="text-sm text-slate-300 mb-4 bg-black/30 p-3 rounded-lg whitespace-pre-line border border-purple-500/20">
                    {quest.description}
                  </div>
                )}
                
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-green-400">+{quest.xp} XP</span>
                  <span className="text-yellow-400">+{quest.gold} Gold</span>
                </div>
                {!quest.completed && (
                  <button 
                    onClick={() => completeQuest(quest.id)}
                    className="w-full mt-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:opacity-90 transition"
                  >
                    Complete Quest
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Feature Previews (Locked) */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Lock className="w-6 h-6 text-purple-400" />
            Unlock at Higher Levels
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Advanced Dungeons', level: 5, icon: Trophy, desc: 'Challenge yourself with elite missions' },
              { name: 'Guild System', level: 10, icon: Users, desc: 'Join forces with other hunters' },
              { name: 'System Store', level: 15, icon: ShoppingBag, desc: 'Spend gold on real rewards' },
            ].map((feature) => (
              <div key={feature.name} className="bg-black/30 backdrop-blur rounded-xl p-6 border border-slate-700 opacity-60">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-slate-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{feature.name}</h3>
                    <p className="text-sm text-slate-400">Unlocks at Level {feature.level}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-500">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}