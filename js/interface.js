window.GameUI={
 showScreen(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));document.getElementById(id)?.classList.add("active");},
 modal({eyebrow="BIBLIOTECA ANTIGA",title,symbol="✧",content="",actions=[]}){
  document.getElementById("modal-eyebrow").textContent=eyebrow;document.getElementById("modal-title").textContent=title;document.getElementById("modal-symbol").textContent=symbol;document.getElementById("modal-content").innerHTML=content;
  const host=document.getElementById("modal-actions");host.innerHTML="";
  actions.forEach(a=>{const b=document.createElement("button");b.className="button "+(a.primary?"primary":"ghost");b.textContent=a.label;b.addEventListener("click",()=>{this.closeModal();a.onClick?.();});host.appendChild(b);});
  const backdrop=document.getElementById("modal-backdrop");
  backdrop.classList.add("open");
  const first=backdrop.querySelector(".modal-actions button")||document.getElementById("modal-close");
  requestAnimationFrame(()=>first?.focus());
 },
 closeModal(){document.getElementById("modal-backdrop").classList.remove("open");},
 updateInventory(items){const host=document.getElementById("inventory-items");host.innerHTML="";if(!items.length){host.innerHTML='<div class="inventory-empty">Sua mochila está vazia.</div>';}items.forEach(it=>{const el=document.createElement("div");el.className="inventory-item";el.title=it.name;el.innerHTML=`${it.icon}<small>1</small>`;host.appendChild(el);});document.getElementById("inventory-count").textContent=`${items.length}/4`;}
};