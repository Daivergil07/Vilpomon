const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

canvas.width = 1024
canvas.height = 540

  // === Initialize playerData from localStorage IMMEDIATELY ===
  ; (function initPlayerData() {
    if (!window.playerData) {
      const saved = localStorage.getItem('pokemonData')
      if (saved) {
        window.playerData = JSON.parse(saved)
      } else {
        window.playerData = {
          level: 1,
          exp: 0,
          maxHealth: 100,
          health: 100,
          hpPotions: 10,
          ethers: 5,
          pokeBalls: 5,
          money: 1000
        }
      }
    }
    // Ensure team array exists
    if (!window.playerData.team || !Array.isArray(window.playerData.team) || window.playerData.team.length === 0) {
      window.playerData.team = [
        {
          name: 'Emby',
          level: window.playerData.level || 1,
          exp: window.playerData.exp || 0,
          health: window.playerData.maxHealth || 100,
          maxHealth: window.playerData.maxHealth || 100,
          attacks: JSON.parse(JSON.stringify(monsters.Emby.attacks))
        }
      ]
    }
    console.log('📦 playerData initialized:', window.playerData)
  })()
const collisionsMap = []
for (let i = 0; i < collisions.length; i += 70) {
  collisionsMap.push(collisions.slice(i, 70 + i))
}

const battleZonesMap = []
for (let i = 0; i < battleZonesData.length; i += 70) {
  battleZonesMap.push(battleZonesData.slice(i, 70 + i))
}

const charactersMap = []
for (let i = 0; i < charactersMapData.length; i += 70) {
  charactersMap.push(charactersMapData.slice(i, 70 + i))
}
console.log(charactersMap)

const boundaries = []
const battleZones = []
const characters = []
const villagerImg = new Image()
villagerImg.src = './img/villager/Idle.png'
const oldManImg = new Image()
oldManImg.src = './img/oldMan/Idle.png'

window.currentMapName = 'Main';

const offset = {
  x: -735,
  y: -650
}

window.initMainMapData = function () {
  boundaries.length = 0;
  battleZones.length = 0;
  characters.length = 0;

  collisionsMap.forEach((row, i) => {
    row.forEach((symbol, j) => {
      if (symbol === 1025)
        boundaries.push(
          new Boundary({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            }
          })
        )
    })
  })

  battleZonesMap.forEach((row, i) => {
    row.forEach((symbol, j) => {
      if (symbol === 1025)
        battleZones.push(
          new Boundary({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            }
          })
        )
    })
  })

  charactersMap.forEach((row, i) => {
    row.forEach((symbol, j) => {
      // 1026 === villager (Prabowo)
      if (symbol === 1026) {
        characters.push(
          new Character({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            },
            image: villagerImg,
            frames: {
              max: 4,
              hold: 60
            },
            scale: 3,
            animate: true,
            hasQuest: true, // NPC ini punya quest awal
            name: 'Prabowo',
            dialogue: [
              'Prabowo: "Ayo! Jangan biarkan mereka merusak desa ini!"',
              'Prabowo: "Tolong carikan kakek Faiz, dia ada di arah timur desa!"'
            ],
            onInteract: function() {
              if (this.hasQuest) {
                this.hasQuest = false;
                document.getElementById('questText').innerText = '[ ] Temui Kakek Faiz di Timur';
                
                // Berikan quest ke Faiz
                const faiz = characters.find(c => c.name === 'Faiz');
                if (faiz) faiz.hasQuest = true;

                this.dialogue = ['Prabowo: "Terima kasih sudah membantuku! Cepat temui kakek Faiz!"'];
                this.dialogueIndex = 0;
                document.querySelector('#characterDialogueBox').innerHTML = this.dialogue[0];
              }
            }
          })
        );
      }

      // 1024 === Mas Anis with interaction sound
      else if (symbol === 1024) {
        characters.push(
          new Character({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            },
            image: villagerImg,
            frames: {
              max: 4,
              hold: 60
            },
            scale: 3,
            animate: true,
            dialogue: [
              'Mas Anis: "Ayo, kita tak boleh kalah! Semua harapan ada di tanganmu sekarang!"',
              'Mas Anis: "Tunjukkan pada mereka siapa yang lebih kuat! Hajar mereka dengan semangatmu!..Dan ingat jangan terlalu sering untuk menggunakan skill yang sama karena penggunaan skill yang terbatas"',
              'Mas Anis: "Ingat, setiap kemenangan kita adalah langkah besar menuju kejayaan! Jangan ragu!"'
            ],
            onInteract: () => {
              console.log('Interaksi dengan Mas Anis dimulai');

              try {
                if (interactSound) { // Pastikan interactSound terdefinisi
                  interactSound.stop(); // hentikan jika sedang bermain
                  interactSound.play().then(() => {
                    console.log('Audio diputar');
                  }).catch(error => {
                    console.error('Gagal memutar audio:', error);
                  });
                } else {
                  console.error('Audio interactSound tidak ditemukan!');
                }
              } catch (error) {
                console.error('Error saat memutar audio:', error);

              }
            }
          })
        );
      }

      // 1035 === Faiz (old man)
      else if (symbol === 1035) {
        characters.push(
          new Character({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            },
            image: oldManImg,
            frames: {
              max: 4,
              hold: 60
            },
            scale: 3,
            hasQuest: false, // Menunggu dipanggil Prabowo
            name: 'Faiz',
            dialogue: [
              'Faiz: "Ingatlah Wahai Anak Muda, jalanmu tidak akan mudah..."',
              'Faiz: "Kunci kemenangan ada di Jawa, kuharapkan kamu mampu menemukannya!"'
            ],
            onInteract: function() {
              console.log('onInteract Faiz dijalankan')
              if (window.discordSound) {
                window.discordSound.stop()
                window.discordSound.play().catch((err) =>
                  console.error('Gagal memutar suara Discord:', err)
                )
              }
              if (this.hasQuest) {
                this.hasQuest = false;
                document.getElementById('questText').innerText = '[x] Selesai: Info dari Faiz';
                document.getElementById('questText').style.color = '#00ff00';
                this.dialogue = [
                  'Faiz: "Kamu berhasil menemukanku! Ini hadiah untukmu."',
                  'Faiz: "Lanjutkan perjalananmu, kunci kemenangan ada padamu!"'
                ];
                this.dialogueIndex = 0;
                document.querySelector('#characterDialogueBox').innerHTML = this.dialogue[0];
                window.playerData.money += 500;
                showNotification('Kamu mendapat $500 dari Kakek Faiz!');
              }
            }
          })
        );
      }

      // 1043 === Vergiil (PokeCenter Healer / Nurse)
      else if (symbol === 1043) {
        characters.push(
          new Character({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            },
            image: oldManImg,
            frames: {
              max: 4,
              hold: 60
            },
            scale: 3,
            dialogue: [
              'Nurse Vergiil: "Semoga perjalananmu menyenangkan! Sampai jumpa lagi!"'
            ],
            onInteract: () => {
              // Trigger Pokemon Center healing animation
              playHealingAnimation()
            }
          })
        );
      }

      // 1050 === Shopkeeper (Poké Mart)
      else if (symbol === 1050) {
        characters.push(
          new Character({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            },
            image: oldManImg, // Menggunakan oldManImg sementara
            frames: {
              max: 4,
              hold: 60
            },
            scale: 3,
            dialogue: [
              'Penjual: "Selamat datang di Poké Mart!"',
              'Penjual: "Kami menjual Potion, Ether, dan Pokéball. Silakan lihat-lihat!"'
            ],
            onInteract: () => {
              // Membuka antarmuka UI Toko
              if (typeof openShop === 'function') {
                openShop()
              }
            }
          })
        );
      }


      // Add boundaries for non-zero symbol values
      if (symbol !== 0) {
        boundaries.push(
          new Boundary({
            position: {
              x: j * Boundary.width + offset.x,
              y: i * Boundary.height + offset.y
            }
          })
        );
      }
    });
  });
} // END of window.initMainMapData



const image = new Image()
image.src = './img/Pellet Town.png'

const foregroundImage = new Image()
foregroundImage.src = './img/foregroundObjects.png'

const playerDownImage = new Image()
playerDownImage.src = './img/playerDown.png'

const playerUpImage = new Image()
playerUpImage.src = './img/playerUp.png'

const playerLeftImage = new Image()
playerLeftImage.src = './img/playerLeft.png'

const playerRightImage = new Image()
playerRightImage.src = './img/playerRight.png'

const player = new Sprite({
  position: {
    x: canvas.width / 2 - 192 / 4 / 2,
    y: canvas.height / 2 - 68 / 2
  },
  image: playerDownImage,
  frames: {
    max: 4,
    hold: 10
  },
  sprites: {
    up: playerUpImage,
    left: playerLeftImage,
    right: playerRightImage,
    down: playerDownImage
  }
})

window.player = player;

const background = new Sprite({
  position: {
    x: offset.x,
    y: offset.y
  },
  image: image
})

const foreground = new Sprite({
  position: {
    x: offset.x,
    y: offset.y
  },
  image: foregroundImage
})

const keys = {
  w: { pressed: false },
  a: { pressed: false },
  s: { pressed: false },
  d: { pressed: false },
  space: { pressed: false },
  shift: { pressed: false }
}


// Inisialisasi peta pertama kali (HARUS sebelum movables/renderables)
window.initMainMapData();

const movables = [
  background,
  ...boundaries,
  foreground,
  ...battleZones,
  ...characters
]
const renderables = [
  background,
  ...boundaries,
  ...battleZones,
  ...characters,
  player,
  foreground
]

const battle = {
  initiated: false
}

function animate() {
  const animationId = window.requestAnimationFrame(animate)
  renderables.forEach((renderable) => {
    renderable.draw()
  })

  let moving = true
  player.animate = false

  if (battle.initiated) return

  const isMoving = keys.w.pressed || keys.a.pressed || keys.s.pressed || keys.d.pressed

  // Battle trigger
  if (isMoving) {
    for (let i = 0; i < battleZones.length; i++) {
      const battleZone = battleZones[i]
      const overlappingArea =
        (Math.min(player.position.x + player.width, battleZone.position.x + battleZone.width) -
          Math.max(player.position.x, battleZone.position.x)) *
        (Math.min(player.position.y + player.height, battleZone.position.y + battleZone.height) -
          Math.max(player.position.y, battleZone.position.y))

      if (
        rectangularCollision({
          rectangle1: player,
          rectangle2: battleZone
        }) &&
        overlappingArea > (player.width * player.height) / 2 &&
        Math.random() < 0.01
      ) {
        window.cancelAnimationFrame(animationId)
        audio.Map.stop()
        audio.initBattle.play()
        audio.battle.play()
        battle.initiated = true
        gsap.to('#overlappingDiv', {
          opacity: 1,
          repeat: 3,
          yoyo: true,
          duration: 0.4,
          onComplete() {
            gsap.to('#overlappingDiv', {
              opacity: 1,
              duration: 0.4,
              onComplete() {
                initBattle()
                animateBattle()
                gsap.to('#overlappingDiv', {
                  opacity: 0,
                  duration: 0.4
                })
              }
            })
          }
        })
        return
      }
    }
  }

  if (!isMoving) return

  const direction = lastKey
  const moveSpeed = keys.shift.pressed ? 6 : 3

  const directions = {
    w: {
      image: player.sprites.up,
      offset: { x: 0, y: moveSpeed },
      move: () => movables.forEach((movable) => (movable.position.y += moveSpeed))
    },
    a: {
      image: player.sprites.left,
      offset: { x: moveSpeed, y: 0 },
      move: () => movables.forEach((movable) => (movable.position.x += moveSpeed))
    },
    s: {
      image: player.sprites.down,
      offset: { x: 0, y: -moveSpeed },
      move: () => movables.forEach((movable) => (movable.position.y -= moveSpeed))
    },
    d: {
      image: player.sprites.right,
      offset: { x: -moveSpeed, y: 0 },
      move: () => movables.forEach((movable) => (movable.position.x -= moveSpeed))
    }
  }

  const current = directions[direction]
  if (!current) return

  player.animate = true
  player.image = current.image

  checkForCharacterCollision({
    characters,
    player,
    characterOffset: current.offset
  })

  for (let i = 0; i < boundaries.length; i++) {
    const boundary = boundaries[i]
    const collision = rectangularCollision({
      rectangle1: player,
      rectangle2: {
        ...boundary,
        position: {
          x: boundary.position.x + current.offset.x,
          y: boundary.position.y + current.offset.y
        }
      }
    })
    if (collision) {
      moving = false
      break
    }
  }

  if (moving) current.move()
}


let lastKey = ''

window.addEventListener('keydown', (e) => {
  // Overworld Menu Toggle
  if (e.key === 'Enter') {
    if (typeof battle !== 'undefined' && battle.initiated) return; // jangan buka saat battle
    const menu = document.getElementById('overworldMenu');
    if (menu) {
      if (menu.style.display === 'none' || menu.style.display === '') {
        if (typeof openOverworldMenu === 'function') openOverworldMenu();
      } else {
        if (typeof closeOverworldMenu === 'function') closeOverworldMenu();
      }
    }
    return;
  }

  // Jika sedang interaksi, lanjut dialog
  if (player.isInteracting) {
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault()
      player.interactionAsset.dialogueIndex++

      const { dialogueIndex, dialogue } = player.interactionAsset
      if (dialogueIndex <= dialogue.length - 1) {
        document.querySelector('#characterDialogueBox').innerHTML =
          player.interactionAsset.dialogue[dialogueIndex]
        return
      }

      // Selesai bicara
      player.isInteracting = false
      player.interactionAsset.dialogueIndex = 0
      document.querySelector('#characterDialogueBox').style.display = 'none'
    }
    return
  }

  // Mulai interaksi saat tekan spasi
  if ((e.code === 'Space' || e.key === ' ') && player.interactionAsset) {
    e.preventDefault()
    const firstMessage = player.interactionAsset.dialogue[0]
    document.querySelector('#characterDialogueBox').innerHTML = firstMessage
    document.querySelector('#characterDialogueBox').style.display = 'flex'
    player.isInteracting = true

    if (typeof player.interactionAsset.onInteract === 'function') {
      player.interactionAsset.onInteract()
    }
    return
  }

  // Gerakan biasa
  switch (e.key) {
    case 'w':
      keys.w.pressed = true
      lastKey = 'w'
      break
    case 'a':
      keys.a.pressed = true
      lastKey = 'a'
      break
    case 's':
      keys.s.pressed = true
      lastKey = 's'
      break
    case 'd':
      keys.d.pressed = true
      lastKey = 'd'
      break
    case 'Shift':
      keys.shift.pressed = true
      break
  }
})

window.addEventListener('keyup', (e) => {
  switch (e.key) {
    case 'w':
      keys.w.pressed = false
      break
    case 'a':
      keys.a.pressed = false
      break
    case 's':
      keys.s.pressed = false
      break
    case 'd':
      keys.d.pressed = false
      break
    case 'Shift':
      keys.shift.pressed = false
      break
  }
})

// Virtual D-pad
const upButton = document.getElementById('up')
const leftButton = document.getElementById('left')
const downButton = document.getElementById('down')
const rightButton = document.getElementById('right')

const resetKeys = (key) => {
  switch (key) {
    case 'w':
      keys.w.pressed = false
      break
    case 'a':
      keys.a.pressed = false
      break
    case 's':
      keys.s.pressed = false
      break
    case 'd':
      keys.d.pressed = false
      break
  }
}

upButton.addEventListener('touchstart', (e) => {
  e.preventDefault()
  keys.w.pressed = true
  lastKey = 'w'
})
leftButton.addEventListener('touchstart', (e) => {
  e.preventDefault()
  keys.a.pressed = true
  lastKey = 'a'
})
downButton.addEventListener('touchstart', (e) => {
  e.preventDefault()
  keys.s.pressed = true
  lastKey = 's'
})
rightButton.addEventListener('touchstart', (e) => {
  e.preventDefault()
  keys.d.pressed = true
  lastKey = 'd'
})

upButton.addEventListener('touchend', () => resetKeys('w'))
leftButton.addEventListener('touchend', () => resetKeys('a'))
downButton.addEventListener('touchend', () => resetKeys('s'))
rightButton.addEventListener('touchend', () => resetKeys('d'))

// Interaksi tombol 🤝 (mobile)
window.addEventListener('load', () => {
  const interactBtn = document.getElementById('interact-button') || document.getElementById('interactButton')
  if (interactBtn) {
    interactBtn.addEventListener('click', () => {
      const e = new KeyboardEvent('keydown', { key: ' ' })
      window.dispatchEvent(e)
    })
  }
})

// Musik aktif saat pertama kali disentuh
let clicked = false
addEventListener('click', () => {
  if (!clicked) {
    audio.Map.play()
    clicked = true
    if (typeof discordSound !== 'undefined') {
      discordSound.play().catch((e) => console.warn('Gagal mainkan sound:', e))
    }
  }
})

window.addEventListener('load', () => {
  const loadingScreen = document.getElementById('loadingScreen');

  // Simulasi delay load (atau hapus kalau tidak perlu)
  setTimeout(() => {
    loadingScreen.style.display = 'none';

    // Mulai animasi game setelah loading hilang
    ;
  }, 5500); // 1.5 detik, sesuaikan atau hapus delay
});

function showNotification(message, duration = 6000) {
  const notif = document.getElementById('notifBox');
  notif.innerText = message;
  notif.style.display = 'block';

  setTimeout(() => {
    notif.style.display = 'none';
  }, duration);
}

// ===== POKEMON CENTER HEALING SYSTEM =====
function healPokemonTeam() {
  if (!window.playerData) return
  // Ensure team exists
  if (!window.playerData.team || window.playerData.team.length === 0) {
    window.playerData.team = [
      {
        name: 'Emby',
        level: window.playerData.level || 1,
        exp: window.playerData.exp || 0,
        health: window.playerData.maxHealth || 100,
        maxHealth: window.playerData.maxHealth || 100,
        attacks: JSON.parse(JSON.stringify(monsters.Emby.attacks))
      }
    ]
  }

  // Heal all Pokemon
  window.playerData.team.forEach(p => {
    if (p) {
      p.health = p.maxHealth || 100
      if (Array.isArray(p.attacks)) {
        p.attacks.forEach(atk => {
          if (atk) atk.pp = atk.maxPp || 30
        })
      }
    }
  })

  // Sync & Save
  syncPlayerTopLevelData()
  console.log('✅ Pokemon healed!', window.playerData.team)
}

// (initMainMapData sudah dipanggil di atas, sebelum movables)

// Map Manager: loadMap logic with GSAP Fade
window.loadMap = function (mapName, startX, startY) {
  const fade = document.getElementById('fadeScreen');
  if (!fade) return;

  fade.style.display = 'block';
  fade.style.opacity = 0;
  fade.style.pointerEvents = 'auto';

  gsap.to(fade, {
    opacity: 1,
    duration: 0.5,
    onComplete: () => {
      if (mapName === 'Lake') {
        const lakeImage = new Image();
        lakeImage.src = './img/lakeMap.png';
        lakeImage.onload = () => {
          map.image = lakeImage;
          player.position = { x: startX, y: startY };
          window.currentMapName = 'Lake';

          // Hapus semua dinding dan NPC untuk peta danau (karena belum ada data tiled-nya)
          boundaries.length = 0;
          battleZones.length = 0;
          characters.length = 0;

          gsap.to(fade, { opacity: 0, duration: 0.5, onComplete: () => { fade.style.display = 'none'; fade.style.pointerEvents = 'none'; } });
        };
      } else if (mapName === 'Main') {
        const mainMapImage = new Image();
        mainMapImage.src = './img/map.png';
        mainMapImage.onload = () => {
          map.image = mainMapImage;
          player.position = { x: startX, y: startY };
          window.currentMapName = 'Main';

          // Muat kembali semua dinding dan NPC
          window.initMainMapData();

          gsap.to(fade, { opacity: 0, duration: 0.5, onComplete: () => { fade.style.display = 'none'; fade.style.pointerEvents = 'none'; } });
        };
      }
    }
  });
}

// Sync top-level data
function syncPlayerTopLevelData() {
  const firstP = window.playerData.team[0]
  if (firstP) {
    window.playerData.attackPP = window.playerData.attackPP || {}
    if (Array.isArray(firstP.attacks)) {
      firstP.attacks.forEach(a => {
        if (a && a.name) window.playerData.attackPP[a.name] = a.pp
      })
    }
    window.playerData.health = firstP.health
    window.playerData.maxHealth = firstP.maxHealth
  }
  localStorage.setItem('pokemonData', JSON.stringify(window.playerData))
}


function playHealingAnimation() {
  const overlay = document.getElementById('healOverlay')
  const healText = document.getElementById('healText')
  const healBall = document.getElementById('healPokeball')
  if (!overlay || !healText) return

  // Show overlay
  overlay.classList.add('active')
  healText.innerHTML = 'Memulihkan Pokemon...'
  healBall.style.animation = 'healBounce 0.6s ease-in-out infinite'

  // Step 1: "Ding" sounds (3 dings)
  let dingCount = 0
  const dingInterval = setInterval(() => {
    dingCount++
    healBall.classList.remove('heal-glow')
    void healBall.offsetWidth // force reflow
    healBall.classList.add('heal-glow')

    // Play a ding sound if available
    try {
      if (audio && audio.tackleHit) {
        audio.tackleHit.play()
      }
    } catch (e) { }

    healText.innerHTML = 'Memulihkan Pokemon' + '.'.repeat(dingCount)

    if (dingCount >= 3) {
      clearInterval(dingInterval)

      // Step 2: Actually heal
      setTimeout(() => {
        healPokemonTeam()

        // Step 3: Show success
        healBall.style.animation = 'none'
        healBall.classList.add('heal-glow')
        healText.innerHTML = '✨ Pokemon kamu telah dipulihkan! ✨'

        // Step 4: Hide overlay after a moment
        setTimeout(() => {
          overlay.classList.remove('active')
          healBall.classList.remove('heal-glow')
          showNotification('🩺 Semua Pokemon telah dipulihkan secara penuh!')
        }, 1500)
      }, 500)
    }
  }, 800)
}
