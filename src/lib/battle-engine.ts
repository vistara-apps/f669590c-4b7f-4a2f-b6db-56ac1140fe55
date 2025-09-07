import { GAME_CONFIG } from './config';
import type { NFT, Battle, BattleTurn, BattleAction, Trait } from '@/types';

// Battle state interface
interface BattleState {
  nft1: BattleNFT;
  nft2: BattleNFT;
  currentTurn: number;
  activeNFTId: string;
  turnLog: BattleTurn[];
  status: 'active' | 'completed';
  winnerId?: string;
}

interface BattleNFT {
  id: string;
  name: string;
  traits: Trait[];
  currentHealth: number;
  maxHealth: number;
  currentEnergy: number;
  maxEnergy: number;
  statusEffects: StatusEffect[];
}

interface StatusEffect {
  type: 'poison' | 'burn' | 'freeze' | 'boost' | 'shield';
  duration: number;
  value: number;
}

// Battle actions enum
export enum BattleActionType {
  ATTACK = 0,
  DEFEND = 1,
  SPECIAL = 2,
  HEAL = 3,
}

// Battle engine class
export class BattleEngine {
  private state: BattleState;
  private randomSeed: number;

  constructor(nft1: NFT, nft2: NFT, battleId: string) {
    // Initialize battle state
    this.randomSeed = this.generateSeed(battleId);
    this.state = {
      nft1: this.initializeBattleNFT(nft1),
      nft2: this.initializeBattleNFT(nft2),
      currentTurn: 1,
      activeNFTId: this.determineFirstPlayer(nft1, nft2),
      turnLog: [],
      status: 'active',
    };
  }

  // Initialize NFT for battle
  private initializeBattleNFT(nft: NFT): BattleNFT {
    const staminaTrait = nft.traits.find(t => t.traitType === 'Stamina') || { value: 50 };
    const maxHealth = Math.floor(100 + (staminaTrait.value * 2));
    
    return {
      id: nft.tokenId,
      name: nft.name || `NFT #${nft.tokenId}`,
      traits: nft.traits,
      currentHealth: maxHealth,
      maxHealth,
      currentEnergy: GAME_CONFIG.maxEnergy,
      maxEnergy: GAME_CONFIG.maxEnergy,
      statusEffects: [],
    };
  }

  // Determine which NFT goes first based on Agility
  private determineFirstPlayer(nft1: NFT, nft2: NFT): string {
    const nft1Agility = nft1.traits.find(t => t.traitType === 'Agility')?.value || 0;
    const nft2Agility = nft2.traits.find(t => t.traitType === 'Agility')?.value || 0;
    
    if (nft1Agility === nft2Agility) {
      // Random if equal agility
      return this.random() < 0.5 ? nft1.tokenId : nft2.tokenId;
    }
    
    return nft1Agility > nft2Agility ? nft1.tokenId : nft2.tokenId;
  }

  // Generate deterministic random seed from battle ID
  private generateSeed(battleId: string): number {
    let hash = 0;
    for (let i = 0; i < battleId.length; i++) {
      const char = battleId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  // Deterministic random number generator
  private random(): number {
    this.randomSeed = (this.randomSeed * 9301 + 49297) % 233280;
    return this.randomSeed / 233280;
  }

  // Execute a battle turn
  public executeTurn(actionType: BattleActionType): BattleTurn {
    if (this.state.status !== 'active') {
      throw new Error('Battle is not active');
    }

    const activeNFT = this.getActiveNFT();
    const targetNFT = this.getTargetNFT();
    const action = this.createBattleAction(actionType, activeNFT);

    // Check if NFT has enough energy
    if (activeNFT.currentEnergy < action.energyCost) {
      throw new Error('Insufficient energy for this action');
    }

    // Execute the action
    const turnResult = this.executeAction(action, activeNFT, targetNFT);

    // Create turn log entry
    const turn: BattleTurn = {
      turnNumber: this.state.currentTurn,
      actingNFTId: activeNFT.id,
      action,
      damage: turnResult.damage,
      effect: turnResult.effect,
      timestamp: new Date(),
    };

    this.state.turnLog.push(turn);

    // Update energy and status effects
    this.updateNFTState(activeNFT, action.energyCost);
    this.processStatusEffects();

    // Check for battle end
    if (this.checkBattleEnd()) {
      this.state.status = 'completed';
      this.state.winnerId = this.determineWinner();
    } else {
      // Switch turns
      this.switchTurns();
    }

    return turn;
  }

  // Create battle action based on type and NFT traits
  private createBattleAction(actionType: BattleActionType, nft: BattleNFT): BattleAction {
    const strength = nft.traits.find(t => t.traitType === 'Strength')?.value || 0;
    const intelligence = nft.traits.find(t => t.traitType === 'Intelligence')?.value || 0;
    const luck = nft.traits.find(t => t.traitType === 'Luck')?.value || 0;

    switch (actionType) {
      case BattleActionType.ATTACK:
        return {
          type: 'attack',
          name: 'Strike',
          description: 'A basic attack',
          baseDamage: GAME_CONFIG.battleActions.attack.baseDamage + Math.floor(strength * 0.5),
          accuracy: GAME_CONFIG.battleActions.attack.accuracy + (luck * 0.002),
          energyCost: GAME_CONFIG.battleActions.attack.energyCost,
        };

      case BattleActionType.DEFEND:
        return {
          type: 'defend',
          name: 'Guard',
          description: 'Reduce incoming damage',
          accuracy: GAME_CONFIG.battleActions.defend.accuracy,
          energyCost: GAME_CONFIG.battleActions.defend.energyCost,
        };

      case BattleActionType.SPECIAL:
        return {
          type: 'special',
          name: 'Power Strike',
          description: 'A powerful attack that costs more energy',
          baseDamage: GAME_CONFIG.battleActions.special.baseDamage + Math.floor(strength * 0.8),
          accuracy: GAME_CONFIG.battleActions.special.accuracy + (luck * 0.001),
          energyCost: GAME_CONFIG.battleActions.special.energyCost,
        };

      case BattleActionType.HEAL:
        return {
          type: 'heal',
          name: 'Recover',
          description: 'Restore health',
          baseDamage: GAME_CONFIG.battleActions.heal.healAmount + Math.floor(intelligence * 0.3),
          accuracy: GAME_CONFIG.battleActions.heal.accuracy,
          energyCost: GAME_CONFIG.battleActions.heal.energyCost,
        };

      default:
        throw new Error('Invalid action type');
    }
  }

  // Execute the battle action
  private executeAction(
    action: BattleAction,
    attacker: BattleNFT,
    target: BattleNFT
  ): { damage?: number; effect?: string } {
    const result: { damage?: number; effect?: string } = {};

    // Check if action hits
    const hitChance = this.random();
    if (hitChance > action.accuracy) {
      result.effect = 'Miss!';
      return result;
    }

    switch (action.type) {
      case 'attack':
      case 'special':
        result.damage = this.calculateDamage(action, attacker, target);
        target.currentHealth = Math.max(0, target.currentHealth - result.damage);
        break;

      case 'defend':
        // Add shield status effect
        attacker.statusEffects.push({
          type: 'shield',
          duration: 2,
          value: GAME_CONFIG.battleActions.defend.damageReduction,
        });
        result.effect = 'Defense increased!';
        break;

      case 'heal':
        const healAmount = action.baseDamage || 0;
        const actualHeal = Math.min(healAmount, attacker.maxHealth - attacker.currentHealth);
        attacker.currentHealth += actualHeal;
        result.damage = actualHeal;
        result.effect = `Healed ${actualHeal} HP!`;
        break;
    }

    return result;
  }

  // Calculate damage with traits and status effects
  private calculateDamage(action: BattleAction, attacker: BattleNFT, target: BattleNFT): number {
    let baseDamage = action.baseDamage || 0;

    // Apply attacker's strength bonus
    const strength = attacker.traits.find(t => t.traitType === 'Strength')?.value || 0;
    baseDamage += Math.floor(strength * 0.3);

    // Apply target's defense
    const defense = target.traits.find(t => t.traitType === 'Defense')?.value || 0;
    const damageReduction = Math.floor(defense * 0.2);
    baseDamage = Math.max(1, baseDamage - damageReduction);

    // Apply status effects
    const shieldEffect = target.statusEffects.find(e => e.type === 'shield');
    if (shieldEffect) {
      baseDamage = Math.floor(baseDamage * (1 - shieldEffect.value));
    }

    // Add some randomness (±20%)
    const randomMultiplier = 0.8 + (this.random() * 0.4);
    baseDamage = Math.floor(baseDamage * randomMultiplier);

    return Math.max(1, baseDamage);
  }

  // Update NFT state after action
  private updateNFTState(nft: BattleNFT, energyCost: number): void {
    // Consume energy
    nft.currentEnergy = Math.max(0, nft.currentEnergy - energyCost);

    // Regenerate some energy each turn
    nft.currentEnergy = Math.min(
      nft.maxEnergy,
      nft.currentEnergy + GAME_CONFIG.energyRegenRate
    );
  }

  // Process status effects
  private processStatusEffects(): void {
    [this.state.nft1, this.state.nft2].forEach(nft => {
      nft.statusEffects = nft.statusEffects.filter(effect => {
        // Apply effect
        switch (effect.type) {
          case 'poison':
          case 'burn':
            nft.currentHealth = Math.max(0, nft.currentHealth - effect.value);
            break;
        }

        // Decrease duration
        effect.duration--;
        return effect.duration > 0;
      });
    });
  }

  // Check if battle should end
  private checkBattleEnd(): boolean {
    return (
      this.state.nft1.currentHealth <= 0 ||
      this.state.nft2.currentHealth <= 0 ||
      this.state.currentTurn >= GAME_CONFIG.maxTurnsPerBattle
    );
  }

  // Determine battle winner
  private determineWinner(): string {
    if (this.state.nft1.currentHealth <= 0 && this.state.nft2.currentHealth <= 0) {
      // Draw - winner is the one with higher max health
      return this.state.nft1.maxHealth >= this.state.nft2.maxHealth 
        ? this.state.nft1.id 
        : this.state.nft2.id;
    }

    if (this.state.nft1.currentHealth <= 0) {
      return this.state.nft2.id;
    }

    if (this.state.nft2.currentHealth <= 0) {
      return this.state.nft1.id;
    }

    // Timeout - winner is the one with more health
    return this.state.nft1.currentHealth >= this.state.nft2.currentHealth
      ? this.state.nft1.id
      : this.state.nft2.id;
  }

  // Switch active player
  private switchTurns(): void {
    this.state.activeNFTId = this.state.activeNFTId === this.state.nft1.id
      ? this.state.nft2.id
      : this.state.nft1.id;
    this.state.currentTurn++;
  }

  // Get active NFT
  private getActiveNFT(): BattleNFT {
    return this.state.activeNFTId === this.state.nft1.id
      ? this.state.nft1
      : this.state.nft2;
  }

  // Get target NFT
  private getTargetNFT(): BattleNFT {
    return this.state.activeNFTId === this.state.nft1.id
      ? this.state.nft2
      : this.state.nft1;
  }

  // Get current battle state
  public getBattleState(): BattleState {
    return { ...this.state };
  }

  // Get battle summary
  public getBattleSummary(): {
    winner: string;
    loser: string;
    turns: number;
    finalHealths: { [nftId: string]: number };
  } {
    const winner = this.state.winnerId!;
    const loser = winner === this.state.nft1.id ? this.state.nft2.id : this.state.nft1.id;

    return {
      winner,
      loser,
      turns: this.state.currentTurn,
      finalHealths: {
        [this.state.nft1.id]: this.state.nft1.currentHealth,
        [this.state.nft2.id]: this.state.nft2.currentHealth,
      },
    };
  }

  // Static method to simulate a complete battle
  static simulateBattle(nft1: NFT, nft2: NFT, battleId: string): Battle {
    const engine = new BattleEngine(nft1, nft2, battleId);
    const turnLog: BattleTurn[] = [];

    // Auto-battle with random actions
    while (engine.state.status === 'active' && engine.state.currentTurn < GAME_CONFIG.maxTurnsPerBattle) {
      const randomAction = Math.floor(engine.random() * 4) as BattleActionType;
      
      try {
        const turn = engine.executeTurn(randomAction);
        turnLog.push(turn);
      } catch (error) {
        // If action fails (e.g., not enough energy), try a basic attack
        try {
          const turn = engine.executeTurn(BattleActionType.ATTACK);
          turnLog.push(turn);
        } catch {
          // If even basic attack fails, skip turn
          engine.switchTurns();
        }
      }
    }

    const summary = engine.getBattleSummary();

    return {
      battleId,
      player1NFTId: nft1.tokenId,
      player2NFTId: nft2.tokenId,
      winnerNFTId: summary.winner,
      turnLog,
      createdAt: new Date(),
      status: 'completed',
      battleType: 'casual',
    };
  }
}
