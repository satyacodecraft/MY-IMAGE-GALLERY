(() => {
  const gallery = document.getElementById('gallery')
  const cards = Array.from(document.querySelectorAll('.card'))
  const filters = document.getElementById('filters')

  const lb = document.getElementById('lightbox')
  const lbImage = document.getElementById('lbImage')
  const lbCaption = document.getElementById('lbCaption')
  const lbClose = document.getElementById('lbClose')
  const lbPrev = document.getElementById('lbPrev')
  const lbNext = document.getElementById('lbNext')

  // category modal elements
  const categoryModal = document.getElementById('categoryModal')
  const catGrid = document.getElementById('catGrid')
  const catTitle = document.getElementById('catTitle')
  const catClose = document.getElementById('catClose')

  let currentGroup = []   // array of card elements in the active lightbox group
  let currentIdx = 0

  // Helper: populate thumbnails in category modal
  function openCategoryModal(cat){
    catGrid.innerHTML = ''
    const group = (cat === 'all') ? cards.filter(c => c.style.display !== 'none') : cards.filter(c => c.dataset.category === cat)
    if(group.length === 0) return
    catTitle.textContent = cat.charAt(0).toUpperCase() + cat.slice(1) + ' — Collection'
    group.forEach((c, idx)=>{
      const clone = c.cloneNode(true)
      // remove inline display properties for modal
      clone.style.display = ''
      // clicking a card in modal opens the lightbox with that group's images
      clone.addEventListener('click', ()=>{
        currentGroup = group
        currentIdx = idx
        showLightbox()
        closeCategoryModal()
      })
      catGrid.appendChild(clone)
    })
    categoryModal.setAttribute('aria-hidden','false')
    document.body.style.overflow = 'hidden'
  }

  // close / open category modal
  function closeCategoryModal(){
    categoryModal.setAttribute('aria-hidden','true')
    document.body.style.overflow = ''
  }

  // Filter logic: show/hide thumbnails and open category modal on click
  filters.addEventListener('click', e=>{
    const btn = e.target.closest('button')
    if(!btn) return
    Array.from(filters.querySelectorAll('button')).forEach(b=>b.classList.remove('active'))
    btn.classList.add('active')
    const cat = btn.dataset.cat

    // show/hide thumbnails on main page
    cards.forEach(c=>{
      if(cat === 'all' || c.dataset.category === cat){
        c.style.display = ''
      } else {
        c.style.display = 'none'
      }
    })

    // open the collection modal (so user sees all images in that category)
    openCategoryModal(cat)
  })

  // clicking thumbnails on main page still opens lightbox limited to that category
  function openLightboxFromCard(card){
    const cat = card.dataset.category || 'all'
    currentGroup = cards.filter(c => c.dataset.category === cat)
    if(currentGroup.length === 0){
      currentGroup = cards.filter(c => c.style.display !== 'none')
    }
    currentIdx = currentGroup.indexOf(card)
    if(currentIdx === -1) currentIdx = 0
    showLightbox()
  }

  function showLightbox(){
    const target = currentGroup[currentIdx]
    const img = target.querySelector('img')
    lbImage.src = img.src
    lbImage.alt = img.alt || ''
    lbCaption.textContent = target.querySelector('figcaption')?.textContent || ''
    lb.setAttribute('aria-hidden','false')
    document.body.style.overflow = 'hidden'
  }

  // Navigation
  function closeLightbox(){
    lb.setAttribute('aria-hidden','true')
    document.body.style.overflow = ''
  }
  function prev(){
    if(!currentGroup.length) return
    currentIdx = (currentIdx - 1 + currentGroup.length) % currentGroup.length
    showLightbox()
  }
  function next(){
    if(!currentGroup.length) return
    currentIdx = (currentIdx + 1) % currentGroup.length
    showLightbox()
  }

  // Attach events to cards on main page
  cards.forEach(card=>{
    card.addEventListener('click', ()=> openLightboxFromCard(card))
  })

  // Lightbox controls
  lbClose.addEventListener('click', closeLightbox)
  lbPrev.addEventListener('click', prev)
  lbNext.addEventListener('click', next)

  // category modal controls
  catClose.addEventListener('click', closeCategoryModal)
  categoryModal.addEventListener('click', (e)=>{
    if(e.target === categoryModal) closeCategoryModal()
  })

  // keyboard
  document.addEventListener('keydown', (e)=>{
    if(lb.getAttribute('aria-hidden') === 'false'){
      if(e.key === 'Escape') closeLightbox()
      if(e.key === 'ArrowLeft') prev()
      if(e.key === 'ArrowRight') next()
    } else if(categoryModal.getAttribute('aria-hidden') === 'false'){
      if(e.key === 'Escape') closeCategoryModal()
    }
  })

  // click outside lightbox image to close
  lb.addEventListener('click', (e)=>{
    if(e.target === lb) closeLightbox()
  })
})()
