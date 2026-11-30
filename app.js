// PHONG FASHION - JavaScript thuần
const $ = (selector) => document.querySelector(selector);
const money = (value) => value.toLocaleString("vi-VN") + "₫";
let currentCategory = "all";
let searchTerm = "";
let sortMode = "default";
let cart = JSON.parse(localStorage.getItem("phongFashionCart") || "[]");
let favorites = JSON.parse(localStorage.getItem("phongFashionFavorites") || "[]");

function saveData(){
  localStorage.setItem("phongFashionCart", JSON.stringify(cart));
  localStorage.setItem("phongFashionFavorites", JSON.stringify(favorites));
}
function getFilteredProducts(){
  let result = products.filter(p => (currentCategory === "all" || p.category === currentCategory) && p.name.toLowerCase().includes(searchTerm));
  if(sortMode === "low") result.sort((a,b)=>a.price-b.price);
  if(sortMode === "high") result.sort((a,b)=>b.price-a.price);
  if(sortMode === "name") result.sort((a,b)=>a.name.localeCompare(b.name,"vi"));
  return result;
}
function productCard(p){
  const liked = favorites.includes(p.id);
  return `<article class="product-card">
    <div class="product-image" data-detail="${p.id}">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <span class="tag ${p.group==="sale"?"sale":""}">${p.tag}</span>
      <button class="heart ${liked?"active":""}" data-favorite="${p.id}" aria-label="Yêu thích">${liked?"♥":"♡"}</button>
      <button class="quick-add" data-add="${p.id}">THÊM VÀO GIỎ</button>
    </div>
    <div class="product-info"><span class="product-category">${p.category}</span><h4>${p.name}</h4>
      <span class="price">${money(p.price)}</span>${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:""}
    </div></article>`;
}
function renderProducts(){
  const all = getFilteredProducts();
  const groups = {newProducts:"new",hotProducts:"hot",saleProducts:"sale"};
  Object.entries(groups).forEach(([id,group])=>{
    const items = all.filter(p=>p.group===group);
    $("#"+id).innerHTML = items.map(productCard).join("");
    $("#"+id).closest(".product-group").classList.toggle("hidden", items.length===0);
  });
  const regular = all;
  $("#allProducts").innerHTML = regular.map(productCard).join("");
  $("#noProducts").classList.toggle("hidden",all.length!==0);
  $("#allProducts").closest(".product-group").classList.toggle("hidden",all.length===0);
  updateCounts();
}
function updateCounts(){
  $("#cartCount").textContent = cart.reduce((sum,item)=>sum+item.qty,0);
  $("#favoriteCount").textContent = favorites.length;
}
function showToast(message){
  const toast=$("#toast"); toast.textContent=message; toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2200);
}
function addToCart(id){
  const found=cart.find(item=>item.id===id);
  if(found) found.qty++; else cart.push({id,qty:1});
  saveData(); renderCart(); updateCounts(); showToast("Đã thêm sản phẩm vào giỏ hàng!");
}
function changeQty(id,amount){
  const item=cart.find(x=>x.id===id); if(!item)return;
  item.qty+=amount; if(item.qty<=0) cart=cart.filter(x=>x.id!==id);
  saveData();renderCart();updateCounts();
}
function removeFromCart(id){cart=cart.filter(x=>x.id!==id);saveData();renderCart();updateCounts();}
function renderCart(){
  const box=$("#cartItems");
  if(!cart.length){box.innerHTML='<p class="empty-state">Giỏ hàng đang trống.</p>';$("#cartTotal").textContent=money(0);return;}
  box.innerHTML=cart.map(item=>{
    const p=products.find(x=>x.id===item.id); if(!p)return "";
    return `<div class="cart-row"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><small>${money(p.price)}</small><div class="qty-controls"><button data-qty="-1" data-id="${p.id}">−</button><span>${item.qty}</span><button data-qty="1" data-id="${p.id}">+</button></div></div><button class="remove-item" data-remove="${p.id}">Xóa</button></div>`;
  }).join("");
  const total=cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.qty,0);
  $("#cartTotal").textContent=money(total);
}
function toggleFavorite(id){
  favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
  saveData();renderProducts();updateCounts();showToast(favorites.includes(id)?"Đã thêm vào yêu thích":"Đã bỏ khỏi yêu thích");
}
function showProductDetail(id){
  const p=products.find(x=>x.id===id);if(!p)return;
  $("#modalContent").innerHTML=`<div class="modal-product"><img src="${p.image}" alt="${p.name}"><div><span class="product-category">${p.category}</span><h2>${p.name}</h2><strong class="price">${money(p.price)}</strong><p>${p.description}</p><button class="primary-btn" data-add="${p.id}">THÊM VÀO GIỎ</button></div></div>`;
  $("#productModal").classList.remove("hidden");
}
function openCart(){ $("#cartDrawer").classList.add("open");$("#overlay").classList.add("show"); }
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show"); }

// Sự kiện danh mục, tìm kiếm và sắp xếp
$("#categoryButtons").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category]");if(!btn)return;
  currentCategory=btn.dataset.category;
  document.querySelectorAll(".category-btn").forEach(b=>b.classList.toggle("active",b===btn));
  renderProducts();
});
$("#searchInput").addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();renderProducts();});
$("#sortSelect").addEventListener("change",e=>{sortMode=e.target.value;renderProducts();});

// Ủy quyền sự kiện cho các thẻ sản phẩm được render động
document.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");if(add){addToCart(Number(add.dataset.add));return;}
  const fav=e.target.closest("[data-favorite]");if(fav){e.stopPropagation();toggleFavorite(Number(fav.dataset.favorite));return;}
  const detail=e.target.closest("[data-detail]");if(detail){showProductDetail(Number(detail.dataset.detail));return;}
  const qty=e.target.closest("[data-qty]");if(qty){changeQty(Number(qty.dataset.id),Number(qty.dataset.qty));return;}
  const remove=e.target.closest("[data-remove]");if(remove){removeFromCart(Number(remove.dataset.remove));return;}
});
$("#cartOpen").addEventListener("click",openCart);
$("#cartClose").addEventListener("click",closeCart);
$("#overlay").addEventListener("click",closeCart);
$("#checkoutBtn").addEventListener("click",()=>{
  if(!cart.length){showToast("Bạn chưa có sản phẩm trong giỏ hàng.");return;}
  showToast("Đặt hàng thành công! Cửa hàng sẽ liên hệ xác nhận.");
  cart=[];saveData();renderCart();updateCounts();closeCart();
});
$("#modalClose").addEventListener("click",()=>$("#productModal").classList.add("hidden"));
$("#productModal").addEventListener("click",e=>{if(e.target.id==="productModal")e.currentTarget.classList.add("hidden");});
$("#favoriteToggle").addEventListener("click",()=>{
  currentCategory="all";searchTerm="";
  $("#searchInput").value="";$("#sortSelect").value="default";sortMode="default";
  renderProducts();$("#products").scrollIntoView({behavior:"smooth"});
  showToast("Danh sách yêu thích được đánh dấu bằng ♥");
});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").addEventListener("click",e=>{if(e.target.tagName==="A")$("#mainNav").classList.remove("open");});

// Slider động: next, previous và dot
let slideIndex=0;
const slides=[...document.querySelectorAll(".hero-slide")];
function renderDots(){
  $("#sliderDots").innerHTML=slides.map((_,i)=>`<button class="${i===slideIndex?"active":""}" data-slide="${i}" aria-label="Chuyển đến ảnh ${i+1}"></button>`).join("");
}
function showSlide(index){
  slideIndex=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>slide.classList.toggle("active",i===slideIndex));renderDots();
}
$("#nextSlide").addEventListener("click",()=>showSlide(slideIndex+1));
$("#prevSlide").addEventListener("click",()=>showSlide(slideIndex-1));
$("#sliderDots").addEventListener("click",e=>{const dot=e.target.closest("[data-slide]");if(dot)showSlide(Number(dot.dataset.slide));});
renderDots();

// Form: kiểm tra rỗng, email và số điện thoại
$("#contactForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("#customerName").value.trim(),email=$("#customerEmail").value.trim();
  const phone=$("#customerPhone").value.trim(),message=$("#customerMessage").value.trim();
  const status=$("#formMessage");
  const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern=/^(0|\+84)[0-9]{9,10}$/;
  if(!name||!email||!phone||!message){status.textContent="Vui lòng nhập đầy đủ tất cả thông tin.";status.className="form-message error";return;}
  if(!emailPattern.test(email)){status.textContent="Email không đúng định dạng.";status.className="form-message error";return;}
  if(!phonePattern.test(phone)){status.textContent="Số điện thoại chưa hợp lệ (ví dụ: 0912345678).";status.className="form-message error";return;}
  status.textContent="Cảm ơn bạn! Thông tin liên hệ đã được ghi nhận.";status.className="form-message success";
  e.target.reset();
});

// Chức năng nâng cao: đồng hồ đếm ngược Flash Sale 24 giờ tính từ lúc mở trang
let saleEnd=Date.now()+24*60*60*1000;
function updateCountdown(){
  let remain=Math.max(0,saleEnd-Date.now());
  const h=String(Math.floor(remain/3600000)).padStart(2,"0");
  const m=String(Math.floor((remain%3600000)/60000)).padStart(2,"0");
  const s=String(Math.floor((remain%60000)/1000)).padStart(2,"0");
  $("#countdown").textContent=`${h}:${m}:${s}`;
}
setInterval(updateCountdown,1000);updateCountdown();

renderProducts();renderCart();