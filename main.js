let highestZ = 1;

class Paper {
  holdingPaper = false;
  rotating = false;

  // --- PENGATURAN BARU ---
  // Ubah nilai ini untuk mengatur sensitivitas. Makin kecil, makin lambat.
  rotationSpeed = 1.5; 
  // -------------------------

  startX = 0;
  startY = 0;
  currentX = 0;
  currentY = 0;
  paperX = 0;
  paperY = 0;
  rotation = Math.random() * 30 - 15;
  prevAngle = 0;

  init(paper) {
    const startInteraction = (e) => {
      // Rotasi Desktop (klik kanan)
      if (e.type === 'mousedown' && e.button === 2) {
        this.rotating = true;
        this.holdingPaper = false;
        // Hitung sudut awal untuk perputaran relatif
        this.prevAngle = Math.atan2(e.clientY - this.paperY, e.clientX - this.paperX) * 180 / Math.PI;
        e.preventDefault();
        return;
      }
      
      // Rotasi Mobile (dua jari)
      if (e.type === 'touchstart' && e.touches.length === 2) {
        this.rotating = true;
        this.holdingPaper = false;
        const dx = e.touches[1].clientX - e.touches[0].clientX;
        const dy = e.touches[1].clientY - e.touches[0].clientY;
        this.prevAngle = Math.atan2(dy, dx) * 180 / Math.PI;
        return;
      }

      // Drag (geser)
      this.holdingPaper = true;
      paper.style.zIndex = highestZ;
      highestZ += 1;

      if (e.type === 'mousedown') {
        this.startX = e.clientX;
        this.startY = e.clientY;
      } else if (e.type === 'touchstart') {
        this.startX = e.touches[0].clientX;
        this.startY = e.touches[0].clientY;
      }
      this.currentX = this.startX;
      this.currentY = this.startY;
    }

    const moveInteraction = (e) => {
      if (this.rotating) {
        let currentAngle;
        
        // Rotasi Desktop
        if (e.type === 'mousemove') {
            currentAngle = Math.atan2(e.clientY - this.paperY, e.clientX - this.paperX) * 180 / Math.PI;
        } 
        // Rotasi Mobile
        else if (e.type === 'touchmove' && e.touches.length === 2) {
            const dx = e.touches[1].clientX - e.touches[0].clientX;
            const dy = e.touches[1].clientY - e.touches[0].clientY;
            currentAngle = Math.atan2(dy, dx) * 180 / Math.PI;
        } else {
            return; // Keluar jika bukan event rotasi yang valid
        }
        
        // --- PERUBAHAN UTAMA DI SINI ---
        const angleDiff = currentAngle - this.prevAngle;
        // Atasi lompatan sudut (misal dari 170° ke -170°)
        if (Math.abs(angleDiff) > 180) {
            this.rotation += angleDiff > 0 ? angleDiff - 360 : angleDiff + 360;
        } else {
            this.rotation += angleDiff * this.rotationSpeed; // Terapkan kecepatan rotasi
        }
        // ---------------------------------

        this.prevAngle = currentAngle;
        paper.style.transform = `translateX(${this.paperX}px) translateY(${this.paperY}px) rotateZ(${this.rotation}deg)`;
        return;
      }
      
      if (!this.holdingPaper) return;

      let newX, newY;
      if (e.type === 'mousemove') {
        newX = e.clientX;
        newY = e.clientY;
      } else if (e.type === 'touchmove') {
        newX = e.touches[0].clientX;
        newY = e.touches[0].clientY;
      }
      
      const velX = newX - this.currentX;
      const velY = newY - this.currentY;
      
      this.currentX = newX;
      this.currentY = newY;
      
      this.paperX += velX;
      this.paperY += velY;
      
      paper.style.transform = `translateX(${this.paperX}px) translateY(${this.paperY}px) rotateZ(${this.rotation}deg)`;
    }

    const endInteraction = () => {
      this.holdingPaper = false;
      this.rotating = false;
    }
    
    paper.addEventListener('mousedown', startInteraction);
    paper.addEventListener('touchstart', startInteraction);
    
    window.addEventListener('mousemove', moveInteraction);
    window.addEventListener('touchmove', moveInteraction, { passive: false });

    window.addEventListener('mouseup', endInteraction);
    window.addEventListener('touchend', endInteraction);
    
    paper.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}

const papers = Array.from(document.querySelectorAll('.paper'));
papers.forEach(paper => {
  const p = new Paper();
  p.init(paper);
});