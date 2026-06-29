function isNearBoat() {
  const playerCenterX = player.position.x + player.width / 2
  const playerCenterY = player.position.y + player.height / 2

  // Posisi perahu (kira-kira)
  const boatX = 750 // ← ubah sesuai koordinat perahu kamu
  const boatY = 320
  const boatWidth = 40
  const boatHeight = 40

  return (
    playerCenterX > boatX &&
    playerCenterX < boatX + boatWidth &&
    playerCenterY > boatY &&
    playerCenterY < boatY + boatHeight
  )
}
function goToLakeMap() {
  if (typeof window.loadMap === 'function') {
    window.loadMap('Lake', 128, 384);
  }
  // Optional: Ganti musik
  // audio.Map.pause()
  // audio.Lake.play()
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    if (isNearBoat()) {
      goToLakeMap()
    }
  }
})
function isAtLakeExit() {
  return (
    player.position.x >= 110 &&
    player.position.x <= 140 &&
    player.position.y >= 380 &&
    player.position.y <= 420
  )
}

function goBackToMainMap() {
  if (typeof window.loadMap === 'function') {
    window.loadMap('Main', 750, 300);
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && isAtLakeExit()) {
    goBackToMainMap()
  }
})
