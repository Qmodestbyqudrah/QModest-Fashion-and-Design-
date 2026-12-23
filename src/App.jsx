import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, ShoppingBag, Menu, X, Heart, Instagram, Mail, User, LogOut, ChevronLeft, ChevronRight, ImagePlus, Plus, SlidersHorizontal } from 'lucide-react';
import { supabase } from './lib/supabase';

const categories = ['All pieces', 'Abayas', 'Hijabs', 'Niqabs', 'Jilbabs', 'Zuri outfits'];

const starterProducts = [
  { id: 'sample-1', name: 'The Everyday Abaya', category: 'Abayas', price: 28500, description: 'A graceful essential for effortless everyday elegance.', image: 'https://images.unsplash.com/photo-1585487000160-6ebcfbew7a1?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller' },
  { id: 'sample-2', name: 'Soft Drape Hijab', category: 'Hijabs', price: 8500, description: 'Beautifully soft with an easy, flattering drape.', image: 'https://images.unsplash.com/photo-1603217192097-13c306522271?auto=format&fit=crop&w=900&q=85', tag: 'Everyday favourite' },
  { id: 'sample-3', name: 'The Grace Jilbab', category: 'Jilbabs', price: 32000, description: 'Comfortable coverage with a refined silhouette.', image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85', tag: 'Made with care' },
  { id: 'sample-4', name: 'Zuri Occasion Set', category: 'Zuri outfits', price: 45000, description: 'A distinctive look for moments worth remembering.', image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85', tag: 'New collection' }
];

const money = value => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(value || 0));

export default function App() {
  const [products, setProducts] = useState(starterProducts);
  const [activeCategory, setActiveCategory] = useState('All pieces');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(Boolean(supabase));
  const [customer, setCustomer] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [categoriesList, setCategoriesList] = useState([]);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminCategory, setAdminCategory] = useState('');
  const [adminPrice, setAdminPrice] = useState('');
  const [adminDescription, setAdminDescription] = useState('');
  const [adminSizes, setAdminSizes] = useState('S, M, L, XL, XXL');
  const [adminColors, setAdminColors] = useState('Black, Navy, Mocha');
  const [adminPhotos, setAdminPhotos] = useState([]);
  const [adminBusy, setAdminBusy] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [delivery, setDelivery] = useState({recipient_name:'',phone:'',address_line1:'',address_line2:'',city:'',state:'',postal_code:'',country:'Nigeria'});
  const [customerNote, setCustomerNote] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState('');

  const isOwner = customer?.email?.toLowerCase() === 'qmodestbyqudrah@gmail.com';

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    async function loadProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('id,name,category_id,short_description,description,base_price,is_featured,product_images(id,image_url,alt_text,sort_order,is_primary),categories(name),product_variants(id,size,color,price_adjustment,is_active)')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (!alive) return;
      if (!error && data?.length) {
        setProducts(data.map(p => ({
          id: p.id,
          variantId: p.product_variants?.find(v => v.is_active)?.id || null,
          variants: (p.product_variants || []).filter(v => v.is_active),
          images: (p.product_images || []).sort((a,b) => a.sort_order-b.sort_order).map(i => i.image_url),
          name: p.name,
          category: p.categories?.name || 'Collection',
          price: p.base_price,
          description: p.short_description || p.description || 'Thoughtfully made modest fashion.',
          image: p.product_images?.find(i => i.is_primary)?.image_url || p.product_images?.[0]?.image_url || '',
          tag: p.is_featured ? 'Featured' : 'Made with care'
        })));
      }
      setLoading(false);
    }
    loadProducts();
    supabase.from('categories').select('id,name').eq('is_active',true).order('sort_order').then(({data})=>{if(data)setCategoriesList(data);});
    return () => { alive = false; };
  }, []);

  async function loadCustomerData(userId) {
    if (!supabase || !userId) return;
    const { data: saved } = await supabase.from('wishlists').select('product_id,products(id,name,short_description,description,base_price,product_images(image_url,is_primary),categories(name))').eq('user_id', userId);
    if (saved) setWishlist(saved.map(row => { const p = row.products; return p ? { id:p.id, name:p.name, category:p.categories?.name || 'Collection', price:p.base_price, description:p.short_description || p.description || '', image:p.product_images?.find(i=>i.is_primary)?.image_url || p.product_images?.[0]?.image_url || '', variantId:null } : null; }).filter(Boolean));
    const { data: existingCart } = await supabase.from('carts').select('id').eq('user_id', userId).maybeSingle();
    if (existingCart) {
      const { data: rows } = await supabase.from('cart_items').select('quantity,product_variants(id,size,color,price_adjustment,products(id,name,base_price,short_description,description,product_images(image_url,is_primary),categories(name)))').eq('cart_id', existingCart.id);
      if (rows) setCart(rows.map(row => { const v=row.product_variants; const p=v?.products; return p ? { id:p.id, variantId:v.id, name:p.name, category:p.categories?.name || 'Collection', price:Number(p.base_price)+Number(v.price_adjustment||0), selectedSize:v.size||'', selectedColor:v.color||'', description:p.short_description||p.description||'', image:p.product_images?.find(i=>i.is_primary)?.image_url||p.product_images?.[0]?.image_url||'', quantity:row.quantity } : null; }).filter(Boolean));
    }
  }

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { const user=data.session?.user || null; setCustomer(user); if(user) loadCustomerData(user.id); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => { const user=session?.user || null; setCustomer(user); if(user) loadCustomerData(user.id); else { setCart([]); setWishlist([]); } });
    return () => listener.subscription.unsubscribe();
  }, []);

  const categoryOptions = categoriesList.length ? ['All pieces', ...categoriesList.map(c => c.name)] : categories;

  const filtered = useMemo(() => products.filter(p =>
    (activeCategory === 'All pieces' || p.category?.toLowerCase() === activeCategory.toLowerCase()) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()))
  ), [products, activeCategory, search]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function toggleWishlist(product) {
    const alreadySaved = wishlist.some(item => item.id === product.id);
    setWishlist(current => alreadySaved ? current.filter(item => item.id !== product.id) : [...current, product]);
    if (supabase && customer && !String(product.id).startsWith('sample-')) {
      if (alreadySaved) await supabase.from('wishlists').delete().eq('user_id', customer.id).eq('product_id', product.id);
      else { const { error } = await supabase.from('wishlists').insert({ user_id: customer.id, product_id: product.id }); if (error) setNotice('Could not save this item. Please try again.'); }
    }
    setNotice(alreadySaved ? 'Removed from your wishlist' : 'Saved to your wishlist');
    window.setTimeout(() => setNotice(''), 2600);
  }

  async function addToCart(product) {
    const found = cart.find(item => item.id === product.id && (item.variantId || null) === (product.variantId || null));
    setCart(current => found ? current.map(item => item.id === product.id && (item.variantId || null) === (product.variantId || null) ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }]);
    if (supabase && customer && product.variantId) {
      let { data: existingCart } = await supabase.from('carts').select('id').eq('user_id', customer.id).maybeSingle();
      if (!existingCart) { const created = await supabase.from('carts').insert({ user_id: customer.id }).select('id').single(); existingCart=created.data; }
      if (existingCart) {
        const { data: row } = await supabase.from('cart_items').select('id,quantity').eq('cart_id', existingCart.id).eq('variant_id', product.variantId).maybeSingle();
        if (row) await supabase.from('cart_items').update({ quantity: row.quantity + 1 }).eq('id', row.id);
        else await supabase.from('cart_items').insert({ cart_id: existingCart.id, variant_id: product.variantId, quantity: 1 });
      }
    }
    setNotice(product.name + ' added to your bag');
    window.setTimeout(() => setNotice(''), 2600);
  }

  function openProduct(product) { setSelectedProduct(product); setSelectedPhoto(0); setSelectedSize(product.variants?.[0]?.size || ''); setSelectedColor(product.variants?.[0]?.color || ''); }

  function chooseVariant() {
    const variants = selectedProduct?.variants || [];
    return variants.find(v => (v.size || '') === selectedSize && (v.color || '') === selectedColor) || null;
  }

  async function addSelectedToCart() {
    if (selectedProduct?.variants?.length && !chooseVariant()) { setNotice('Please choose an available size and colour.'); return; }
    const variant = chooseVariant();
    await addToCart({ ...selectedProduct, variantId: variant?.id || selectedProduct.variantId || null, price: Number(selectedProduct.price) + Number(variant?.price_adjustment || 0), selectedSize, selectedColor });
    setSelectedProduct(null);
  }

  async function createProduct(event) {
    event.preventDefault();
    if (!supabase || !isOwner) return;
    if (!adminPhotos.length) { setNotice('Please select at least one product photo.'); return; }
    setAdminBusy(true);
    try {
      const slug = adminName.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') + '-' + Date.now().toString().slice(-6);
      const { data: product, error } = await supabase.from('products').insert({ name:adminName.trim(), slug, category_id:adminCategory || null, short_description:adminDescription, description:adminDescription, base_price:Number(adminPrice), currency:'NGN', is_active:true, made_to_order:true }).select('id').single();
      if (error) throw error;
      const imageRows=[];
      for (let i=0;i<adminPhotos.length;i++) {
        const file=adminPhotos[i];
        const ext=(file.name.split('.').pop() || 'jpg').toLowerCase();
        const path=`${product.id}/${Date.now()}-${i}.${ext}`;
        const {error:uploadError}=await supabase.storage.from('qmodest-products').upload(path,file,{contentType:file.type,upsert:false});
        if(uploadError) throw uploadError;
        const {data:urlData}=supabase.storage.from('qmodest-products').getPublicUrl(path);
        imageRows.push({product_id:product.id,image_url:urlData.publicUrl,alt_text:adminName,sort_order:i,is_primary:i===0});
      }
      const {error:imageError}=await supabase.from('product_images').insert(imageRows);
      if(imageError) throw imageError;
      const sizes=adminSizes.split(',').map(x=>x.trim()).filter(Boolean);
      const colors=adminColors.split(',').map(x=>x.trim()).filter(Boolean);
      const variants=(sizes.length?sizes:['One size']).flatMap(size=>(colors.length?colors:['Default']).map(color=>({product_id:product.id,size,color,sku:`${slug}-${size}-${color}`.toLowerCase().replace(/[^a-z0-9]+/g,'-'),is_active:true})));
      const {error:variantError}=await supabase.from('product_variants').insert(variants);
      if(variantError) throw variantError;
      setNotice('Product published with '+imageRows.length+' photos.'); setAdminName('');setAdminPrice('');setAdminDescription('');setAdminPhotos([]);setAdminOpen(false);
      const {data}=await supabase.from('products').select('id,name,category_id,short_description,description,base_price,is_featured,product_images(id,image_url,alt_text,sort_order,is_primary),categories(name),product_variants(id,size,color,price_adjustment,is_active)').eq('id',product.id).single();
      if(data)setProducts(current=>[{id:data.id,name:data.name,category:data.categories?.name||'Collection',price:data.base_price,description:data.short_description||data.description||'',image:data.product_images?.[0]?.image_url||'',images:data.product_images?.map(i=>i.image_url)||[],variants:data.product_variants||[],variantId:data.product_variants?.[0]?.id,tag:'New arrival'},...current.filter(p=>!String(p.id).startsWith('sample-'))]);
    } catch(error) { setNotice(error.message || 'Could not publish product. Please try again.'); }
    finally { setAdminBusy(false); }
  }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthMessage('');
    if (!supabase) { setAuthMessage('Account service is unavailable. Please try again later.'); return; }
    if (authMode === 'signup' && authPassword !== authConfirmPassword) { setAuthMessage('Your passwords do not match.'); return; }
    if (authPassword.length < 8) { setAuthMessage('Your password must contain at least 8 characters.'); return; }
    setAuthBusy(true);
    try {
      const result = authMode === 'signup'
        ? await supabase.auth.signUp({
            email: authEmail.trim().toLowerCase(),
            password: authPassword,
            options: { data: { full_name: authName.trim() }, emailRedirectTo: window.location.origin }
          })
        : await supabase.auth.signInWithPassword({ email: authEmail.trim().toLowerCase(), password: authPassword });
      if (result.error) throw result.error;
      if (authMode === 'signup' && !result.data.session) {
        setAuthMessage('Your account has been created. Please open the confirmation email we sent you, then return here and sign in.');
      } else {
        setNotice(authMode === 'signup' ? 'Your QModest account is ready. Welcome!' : 'Welcome back to QModest!');
        setAccountOpen(false);
        setAuthPassword('');
        setAuthConfirmPassword('');
        setAuthName('');
        if (result.data.user) await loadCustomerData(result.data.user.id);
      }
    } catch (error) {
      setAuthMessage(error.message || 'We could not complete your request. Please try again.');
    } finally { setAuthBusy(false); }
  }

  async function resetPassword() {
    setAuthMessage('');
    if (!supabase) { setAuthMessage('Account service is unavailable.'); return; }
    if (!authEmail.trim()) { setAuthMessage('Enter your email address first, then choose Forgot password.'); return; }
    setAuthBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(authEmail.trim().toLowerCase(), { redirectTo: window.location.origin });
    setAuthBusy(false);
    setAuthMessage(error ? error.message : 'If an account exists for this email, a password-reset link has been sent. Check your inbox.');
  }

  async function resendConfirmation() {
    setAuthMessage('');
    if (!supabase || !authEmail.trim()) { setAuthMessage('Enter your email address first.'); return; }
    setAuthBusy(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email: authEmail.trim().toLowerCase(), options: { emailRedirectTo: window.location.origin } });
    setAuthBusy(false);
    setAuthMessage(error ? error.message : 'A new confirmation email has been sent. Please check your inbox.');
  }

  async function signOut() { if (supabase) await supabase.auth.signOut(); setAccountOpen(false); setNotice('You have signed out.'); }

  async function startCheckout(event) {
    event.preventDefault();
    if (!customer) { setCheckoutOpen(false); setAccountOpen(true); setNotice('Please sign in or create an account before checkout.'); return; }
    if (!supabase) { setNotice('Store connection is unavailable. Please try again later.'); return; }
    if (cart.some(item => !item.variantId || String(item.id).startsWith('sample-'))) {
      setNotice('Please shop from the live product collection. Preview products cannot be checked out.');
      return;
    }
    setCheckoutBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('paystack-checkout', {
        body: { action:'initialize', items:cart.map(item=>({variant_id:item.variantId,quantity:item.quantity})), address:delivery, customer_note:customerNote }
      });
      if (error) throw error;
      if (!data?.authorization_url) throw new Error(data?.error || 'Could not start Paystack checkout.');
      window.location.assign(data.authorization_url);
    } catch (error) {
      setNotice(error.message || 'Checkout could not start. Please try again.');
      setCheckoutBusy(false);
    }
  }

  useEffect(() => {
    if (!supabase || !customer) return;
    const reference = new URLSearchParams(window.location.search).get('reference');
    if (!reference || !reference.startsWith('qm_')) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase.functions.invoke('paystack-checkout', { body:{action:'verify',reference} });
      if (!active) return;
      if (!error && data?.paid) {
        setOrderConfirmation(data.order_number || 'Your order');
        setCart([]);
        const { data: existingCart } = await supabase.from('carts').select('id').eq('user_id',customer.id).maybeSingle();
        if (existingCart) await supabase.from('cart_items').delete().eq('cart_id',existingCart.id);
        setNotice('Payment confirmed. Thank you for shopping with QModest!');
      } else {
        setNotice(data?.message || error?.message || 'We could not confirm your payment yet. Please contact QModest before paying again.');
      }
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    })();
    return () => { active = false; };
  }, [customer]);


  async function removeCartItem(item) {
    setCart(current => current.filter(p => !(p.id === item.id && (p.variantId || null) === (item.variantId || null))));
    if (supabase && customer && item.variantId) {
      const { data: existingCart } = await supabase.from('carts').select('id').eq('user_id', customer.id).maybeSingle();
      if (existingCart) await supabase.from('cart_items').delete().eq('cart_id', existingCart.id).eq('variant_id', item.variantId);
    }
  }

  return (
    <div className="site-shell">
      <div className="announcement">A little more grace in every day <span>·</span> Welcome to QModest</div>
      <header className="header">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <a className="brand-logo" href="#" aria-label="Q-Modest home"><img src="/qmodest-logo.svg" alt="Q-Modest Fashion and Design" /></a>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#shop" onClick={() => setMenuOpen(false)}>Shop</a>
          <a href="#wishlist" onClick={() => setMenuOpen(false)}>Wishlist ({wishlist.length})</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our story</a>
          <a href="#craft" onClick={() => setMenuOpen(false)}>Our craft</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          {isOwner && <button className="nav-admin-link" onClick={() => {setAdminOpen(true);setMenuOpen(false);}}>Admin: Add product</button>}
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search /></button>
          <button className="icon-button wishlist-header" aria-label="View wishlist" onClick={() => document.getElementById('wishlist')?.scrollIntoView({ behavior: 'smooth' })}><Heart /><span>{wishlist.length}</span></button>
          <button className="icon-button account-button" aria-label="My account" onClick={() => setAccountOpen(!accountOpen)}><User /></button>
          <button className="bag-button" aria-label="Shopping bag" onClick={() => document.getElementById('bag-panel')?.scrollIntoView({ behavior: 'smooth' })}><ShoppingBag /><span>Bag ({cartCount})</span></button>
        </div>
      </header>

      {checkoutOpen && <div className="admin-overlay"><section className="admin-product-panel checkout-panel"><button className="panel-close" onClick={()=>setCheckoutOpen(false)} aria-label="Close checkout"><X/></button><p className="eyebrow">SECURE QMODEST CHECKOUT</p><h2>Delivery details</h2><p className="admin-help">Your order total is {money(cartTotal)}. Pay securely through Paystack. QModest will confirm delivery arrangements separately.</p><form className="admin-product-form" onSubmit={startCheckout}><label>Recipient name<input required value={delivery.recipient_name} onChange={e=>setDelivery({...delivery,recipient_name:e.target.value})}/></label><label>Phone number<input required type="tel" value={delivery.phone} onChange={e=>setDelivery({...delivery,phone:e.target.value})} placeholder="080..."/></label><label>Address<input required value={delivery.address_line1} onChange={e=>setDelivery({...delivery,address_line1:e.target.value})} placeholder="House number and street"/></label><label>Apartment / landmark (optional)<input value={delivery.address_line2} onChange={e=>setDelivery({...delivery,address_line2:e.target.value})}/></label><label>City<input required value={delivery.city} onChange={e=>setDelivery({...delivery,city:e.target.value})}/></label><label>State<input required value={delivery.state} onChange={e=>setDelivery({...delivery,state:e.target.value})}/></label><label>Country<input required value={delivery.country} onChange={e=>setDelivery({...delivery,country:e.target.value})}/></label><label>Order note (optional)<textarea value={customerNote} onChange={e=>setCustomerNote(e.target.value)} placeholder="Any delivery instructions?"/></label><div className="bag-total"><span>Total to pay</span><strong>{money(cartTotal)}</strong></div><button className="primary-button" type="submit" disabled={checkoutBusy}>{checkoutBusy?'Connecting to Paystack…':'Pay securely with Paystack'} <ArrowRight size={16}/></button></form></section></div>}
      {orderConfirmation && <div className="admin-overlay"><section className="admin-product-panel"><p className="eyebrow">PAYMENT CONFIRMED</p><h2>Thank you for your order.</h2><p>Your QModest order number is <strong>{orderConfirmation}</strong>.</p><button className="primary-button" onClick={()=>{setOrderConfirmation('');setCheckoutOpen(false);}}>Continue shopping</button></section></div>}
      {adminOpen && isOwner && <div className="admin-overlay"><section className="admin-product-panel"><button className="panel-close" onClick={()=>setAdminOpen(false)} aria-label="Close admin"><X/></button><p className="eyebrow">QMODEST OWNER STUDIO</p><h2>Add a new piece</h2><p className="admin-help">Upload up to 10 photos for one product tile. The first photo becomes the main storefront image.</p><form onSubmit={createProduct} className="admin-product-form"><label>Product title<input required value={adminName} onChange={e=>setAdminName(e.target.value)} placeholder="e.g. Zuri embroidered abaya"/></label><label>Category<select required value={adminCategory} onChange={e=>setAdminCategory(e.target.value)}><option value="">Choose category</option>{categoriesList.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Price (NGN)<input type="number" min="0" required value={adminPrice} onChange={e=>setAdminPrice(e.target.value)} placeholder="45000"/></label><label>Description<textarea required value={adminDescription} onChange={e=>setAdminDescription(e.target.value)} placeholder="Fabric, fit and details..."/></label><label>Sizes (separate with commas)<input value={adminSizes} onChange={e=>setAdminSizes(e.target.value)} placeholder="S, M, L, XL, XXL"/></label><label>Colours (separate with commas)<input value={adminColors} onChange={e=>setAdminColors(e.target.value)} placeholder="Black, Navy, Mocha"/></label><label className="photo-upload-label"><ImagePlus/> Upload product photos (up to 10)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>setAdminPhotos(Array.from(e.target.files||[]).slice(0,10))}/><small>{adminPhotos.length} of 10 photos selected</small></label>{adminPhotos.length>0 && <div className="admin-photo-preview">{adminPhotos.map((file,i)=><img key={i} src={URL.createObjectURL(file)} alt={`Selected product ${i+1}`}/>)}</div>}<button className="primary-button" type="submit" disabled={adminBusy}>{adminBusy?'Uploading product…':'Publish product'} <ArrowRight size={16}/></button></form></section></div>}

      {accountOpen && <div className="account-panel"><button className="panel-close" onClick={()=>setAccountOpen(false)} aria-label="Close account"><X size={18}/></button>{customer ? <><p className="eyebrow">MY QMODEST ACCOUNT</p><h3>Welcome back</h3><p>{customer.email}</p><p>Your saved wishlist and shopping bag sync to this account.</p><button className="primary-button" onClick={signOut}><LogOut size={16}/> Sign out</button></> : <><p className="eyebrow">YOUR QMODEST ACCOUNT</p><h3>{authMode==='signin'?'Sign in':'Create an account'}</h3><form onSubmit={submitAuth}>{authMode==='signup' && <label>Full name<input type="text" autoComplete="name" required value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Your full name"/></label>}<label>Email address<input type="email" autoComplete="email" required value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete={authMode==='signin'?'current-password':'new-password'} minLength={8} required value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="At least 8 characters"/></label>{authMode==='signup' && <label>Confirm password<input type="password" autoComplete="new-password" minLength={8} required value={authConfirmPassword} onChange={e=>setAuthConfirmPassword(e.target.value)} placeholder="Enter your password again"/></label>}<button className="primary-button" type="submit" disabled={authBusy}>{authBusy?'Please wait…':authMode==='signin'?'Sign in':'Create account'}</button></form>{authMessage && <p className="auth-message" role="status">{authMessage}</p>}{authMode==='signin' && <button className="account-switch" onClick={resetPassword} disabled={authBusy}>Forgot password?</button>}{authMessage.toLowerCase().includes('confirmation email') && <button className="account-switch" onClick={resendConfirmation} disabled={authBusy}>Resend confirmation email</button>}<button className="account-switch" onClick={()=>{setAuthMode(authMode==='signin'?'signup':'signin');setAuthMessage('');}}>{authMode==='signin'?"New to QModest? Create an account":"Already have an account? Sign in"}</button></>}</div>}

      {searchOpen && <div className="search-bar"><Search size={18} /><input autoFocus placeholder="Search the collection..." value={search} onChange={e => setSearch(e.target.value)} /><button onClick={() => { setSearch(''); setSearchOpen(false); }} aria-label="Close search"><X size={18} /></button></div>}

      {selectedProduct && <div className="product-modal-backdrop" onClick={()=>setSelectedProduct(null)}><section className="product-detail-modal" role="dialog" aria-modal="true" aria-label={`${selectedProduct.name} details`} onClick={e=>e.stopPropagation()}><button className="panel-close" onClick={()=>setSelectedProduct(null)} aria-label="Close product details"><X/></button><div className="detail-gallery"><div className="detail-main-photo">{(selectedProduct.images?.length ? selectedProduct.images : [selectedProduct.image]).filter(Boolean).length ? <img src={(selectedProduct.images?.length ? selectedProduct.images : [selectedProduct.image]).filter(Boolean)[selectedPhoto] || selectedProduct.image} alt={selectedProduct.name}/> : <div className="image-placeholder">QMODEST</div>}<span className="gallery-count">{Math.min(selectedPhoto+1,Math.max(1,selectedProduct.images?.length||1))} / {Math.max(1,selectedProduct.images?.length||1)}</span>{(selectedProduct.images?.length||0)>1 && <><button className="gallery-arrow gallery-prev" aria-label="Previous photo" onClick={()=>setSelectedPhoto(i=>(i-1+selectedProduct.images.length)%selectedProduct.images.length)}><ChevronLeft/></button><button className="gallery-arrow gallery-next" aria-label="Next photo" onClick={()=>setSelectedPhoto(i=>(i+1)%selectedProduct.images.length)}><ChevronRight/></button></>}</div>{(selectedProduct.images?.length>1) && <div className="detail-thumbnails">{selectedProduct.images.slice(0,10).map((src,i)=><button className={selectedPhoto===i?'active':''} key={src+i} onClick={()=>setSelectedPhoto(i)}><img src={src} alt={`${selectedProduct.name} photo ${i+1}`}/></button>)}</div>}</div><div className="detail-copy"><p className="eyebrow">{selectedProduct.category}</p><h2>{selectedProduct.name}</h2><strong className="detail-price">{money(Number(selectedProduct.price)+Number(chooseVariant()?.price_adjustment||0))}</strong><p>{selectedProduct.description}</p>{selectedProduct.variants?.length>0 && <><div className="variant-group"><span>Size</span><div>{[...new Set(selectedProduct.variants.map(v=>v.size).filter(Boolean))].map(size=><button className={selectedSize===size?'selected':''} key={size} onClick={()=>setSelectedSize(size)}>{size}</button>)}</div></div><div className="variant-group"><span>Colour</span><div>{[...new Set(selectedProduct.variants.map(v=>v.color).filter(Boolean))].map(color=><button className={selectedColor===color?'selected':''} key={color} onClick={()=>setSelectedColor(color)}>{color}</button>)}</div></div></>}<button className="primary-button detail-add-button" onClick={addSelectedToCart}>Add to bag <ShoppingBag size={16}/></button><button className="detail-wishlist" onClick={()=>toggleWishlist(selectedProduct)}><Heart size={16}/> Save to wishlist</button><p className="detail-note">Need help with sizing? Contact us at qmodestbyqudrah@gmail.com.</p></div></section></div>}

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">MODESTY, WITH A MODERN SOUL</p>
            <h1>Elegance in<br /><em>every layer.</em></h1>
            <p className="hero-description">Thoughtfully designed modest fashion that lets you feel comfortable, confident and beautifully yourself.</p>
            <a className="primary-button" href="#shop">Explore the collection <ArrowRight size={17} /></a>
            <div className="hero-note"><span className="note-line"></span> Made with intention. Worn with confidence.</div>
          </div>
          <div className="hero-image-wrap">
            <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=90" alt="Elegant neutral modest fashion editorial" />
            <div className="image-caption"><span>THE ART OF MODEST DRESS</span><span>01 / QMODEST</span></div>
          </div>
          <div className="hero-vertical">QUDRAH MODEST FASHION AND DESIGN</div>
        </section>

        <section className="values-strip">
          <div><span>01</span><p>Thoughtful design</p></div><div><span>02</span><p>Comfort in every detail</p></div><div><span>03</span><p>Made with care</p></div>
        </section>

        <section className="shop-section section-pad" id="shop">
          <div className="section-heading"><div><p className="eyebrow">THE QMODEST EDIT</p><h2>Pieces to live <em>beautifully.</em></h2></div><p className="section-intro">Discover considered essentials and distinctive pieces, created for a wardrobe that feels like you.</p></div>
          <div className="category-row">{categoryOptions.map(category => <button key={category} className={activeCategory === category ? 'category active' : 'category'} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
          {loading && <p className="loading-text">Bringing the collection together...</p>}
          <div className="product-grid">{filtered.map((product, index) => <article className="product-card" key={product.id}>
            <div className="product-image" onClick={() => openProduct(product)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProduct(product);}}} aria-label={`View ${product.name} details`}>{product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <div className="image-placeholder">QMODEST</div>}<span className="view-details-hint">View details</span><span className="product-tag">{product.tag}</span><button className={wishlist.some(item => item.id === product.id) ? 'wishlist-toggle saved' : 'wishlist-toggle'} aria-label={wishlist.some(item => item.id === product.id) ? 'Remove from wishlist' : 'Add to wishlist'} onClick={e => {e.stopPropagation(); toggleWishlist(product);}}><Heart size={18} fill={wishlist.some(item => item.id === product.id) ? 'currentColor' : 'none'} /></button><button className="quick-add" onClick={e => {e.stopPropagation(); product.variants?.length ? openProduct(product) : addToCart(product);}}>{product.variants?.length ? 'Choose options' : 'Add to bag'} <ArrowRight size={15} /></button></div>
            <div className="product-info"><div><p className="product-category">{product.category}</p><h3><button className="product-title-button" onClick={()=>openProduct(product)}>{product.name}</button></h3><p className="product-description">{product.description}</p></div><strong>{money(product.price)}</strong></div>
          </article>)}</div>
          {!filtered.length && <p className="empty-state">No pieces found. Try another category or search.</p>}
          <p className="collection-footnote">Showing {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'} from the collection</p>
        </section>

        <section className="story-section" id="story">
          <div className="story-image"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1100&q=85" alt="Fashion garments and textures" /></div>
          <div className="story-copy"><p className="eyebrow">A NOTE FROM THE FOUNDER</p><h2>Clothing that honours <em>who you are.</em></h2><p>QModest was born from a love for modest fashion and the beauty of thoughtful details. We believe getting dressed can be an expression of grace, confidence and individuality.</p><p>From everyday essentials to special pieces, each design is guided by a simple idea: modesty can be beautiful, modern and entirely your own.</p><a className="text-link" href="#contact">Get to know QModest <ArrowRight size={16} /></a></div>
        </section>

        <section className="craft-section section-pad" id="craft"><p className="eyebrow">THE QMODEST PROMISE</p><h2>Designed with care.<br /><em>Chosen with intention.</em></h2><p>We are building a thoughtful collection of modest essentials and statement pieces, with attention to the little details that make a difference.</p><a className="primary-button dark-button" href="#shop">Find your piece <ArrowRight size={17} /></a></section>

        <section className="wishlist-section section-pad" id="wishlist"><div><p className="eyebrow">SAVED FOR LATER</p><h2>Your wishlist</h2></div>{wishlist.length ? <div className="wishlist-grid">{wishlist.map(item => <article className="wishlist-item" key={item.id}>{item.image ? <img src={item.image} alt={item.name} /> : <div className="image-placeholder">QMODEST</div>}<div><strong>{item.name}</strong><span>{money(item.price)}</span><button onClick={() => addToCart(item)}>Add to bag</button><button onClick={() => toggleWishlist(item)}>Remove</button></div></article>)}</div> : <p className="empty-bag">Save the pieces you love here and come back to them anytime.</p>}</section>

        <section className="bag-section section-pad" id="bag-panel"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your shopping bag</h2></div>{cart.length ? <div className="bag-content">{cart.map(item => <div className="bag-item" key={`${item.id}-${item.variantId||'default'}`}><div><strong>{item.name}</strong><span>{[item.selectedSize,item.selectedColor].filter(Boolean).join(' · ')} {money(item.price)} × {item.quantity}</span></div><strong>{money(item.price * item.quantity)}</strong><button onClick={() => removeCartItem(item)}>Remove</button></div>)}<div className="bag-total"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><p className="checkout-note">Secure checkout with Paystack. Sign in is required. Delivery fee and dispatch details will be confirmed by QModest separately.</p><button className="primary-button" onClick={() => { if(!customer){setAccountOpen(true);setNotice('Please sign in before checkout.');} else setCheckoutOpen(true); }}>Continue to checkout <ArrowRight size={17} /></button></div> : <p className="empty-bag">Your bag is waiting for something lovely.</p>}</section>
      </main>

      <footer id="contact"><div className="footer-main"><div><a className="brand-logo footer-brand-logo" href="#"><img src="/qmodest-logo.svg" alt="Q-Modest Fashion and Design" /></a><p>Modest fashion, beautifully made.</p></div><div className="footer-links"><p className="eyebrow">EXPLORE</p><a href="#shop">Shop collection</a><a href="#story">Our story</a><a href="#craft">Our promise</a></div><div className="footer-links"><p className="eyebrow">SAY HELLO</p><a href="mailto:qmodestbyqudrah@gmail.com"><Mail size={15} /> qmodestbyqudrah@gmail.com</a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={15} /> Instagram</a></div><div className="newsletter"><p className="eyebrow">A NOTE FROM QMODEST</p><p>New collections and thoughtful updates, occasionally.</p><a href="mailto:qmodestbyqudrah@gmail.com?subject=QModest%20updates">Stay in touch <ArrowRight size={15} /></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Qudrah Modest Fashion and Design</span><span>Made with intention.</span></div></footer>
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}