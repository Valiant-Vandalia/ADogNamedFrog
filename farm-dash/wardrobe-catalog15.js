/* Character-specific wardrobe. IDs are permanent save identifiers. */
(function(root,factory){
 const catalog=factory();
 if(typeof module==='object'&&module.exports)module.exports=catalog;
 else root.FarmWardrobe15=catalog;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const tiers=['Everyday','Deluxe','Complete','Signature','Legendary'];
 const prices=[60,95,150,210,290,370,480,620,0,0,0,0];
 const tierAt=i=>i<2?0:i<4?1:i<6?2:i<8?3:4;
 const rows=[
 'Barn Dance Bandana|Sunday Bow Tie|Deputy Frog|Orchard Daypack|Rainy Day Slicker|Blue Ridge Rescue|Autumn Leaf Cape|Postmaster Frog|County Fair Champion|Victory Pennant|Storybook Satchel|Midnight Trail Guide',
 'Blue Bolt|Clover Sprint|Finish Line Checks|Rose Relay|Carrot Cup|Blue Ridge Peaks|Sunrise Sprint|Trailblazer Wings|Champion Rosette|Gold Medal Dash|Storybook Stars|Comet Chaser',
 'Lily Pad Mantle|Marsh Marigold|Reed Basket|Pond Party Bow|Water Lily Bloom|Dragonfly Wings|Acorn Knapsack|Cattail Creel|Blue Ribbon Bloom|Golden Lotus|Storybook Butterfly|Moonlit Firefly',
 'Sunrise Shell|Clover Patch|Berry Basket|Orchard Blossom|Trail Map|Honeycomb Hill|Mountain Meadow|Night Sky|County Fair Quilt|Golden Sunburst|Traveling Library|Lantern Keeper'
 ].map(s=>s.split('|'));
 const colors=['red blue honey copper honey blue red moss blue red plum blue','blue meadow red plum copper blue honey moss red honey plum blue','meadow honey copper red plum blue copper moss blue honey plum blue','copper moss red plum honey honey meadow blue red copper plum blue'];
 const codes=['frog','blaze','pond','tortoise'];
 const items=rows.flatMap((list,character)=>list.map((name,i)=>{
  const id=codes[character]+'-'+String(i+1).padStart(2,'0'),tier=tierAt(i);
  return Object.freeze({id,character,name,index:i,palette:colors[character].split(" ")[i],tier:tiers[tier],level:tier,price:prices[i],
   earn:tier===4?['mastery','medals','story','trails'][i-8]:null});
 }));
 const byId=Object.fromEntries(items.map(o=>[o.id,o]));
 const forCharacter=k=>items.filter(o=>o.character===k);
 const cost=ids=>ids.reduce((n,id)=>n+(byId[id]?.price||0),0);
 function migrate(d){
  if(d.ward15?.version!==2){
   // Coins are lifetime earnings. Clearing the old spending ledger restores only
   // what was spent, while story thresholds and all other progress stay intact.
   d.ward15={version:2,owned:[],wear:[null,null,null,null],wish:[]};
   d.owned=[];d.wear=[-1,-1,-1,-1];d.spent=0;
   d.ids10={owned:[],wear:[null,null,null,null]};
  }
  return d.ward15;
 }
 function valid(w,available){
  const known=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(byId,id);
  if(!w||w.version!==2||!Array.isArray(w.owned)||!Array.isArray(w.wear)||!Array.isArray(w.wish)||w.wear.length!==4)return false;
  if(w.owned.length>32||w.wish.length>48||new Set(w.owned).size!==w.owned.length||new Set(w.wish).size!==w.wish.length)return false;
  if(w.owned.some(id=>!known(id)||byId[id].level===4)||w.wish.some(id=>!known(id)))return false;
  return w.wear.every((id,k)=>id===null||(known(id)&&byId[id].character===k&&
   (w.owned.includes(id)||(byId[id].level===4&&(!available||available(byId[id]))))));
 }
 return Object.freeze({items,byId,tiers,forCharacter,cost,migrate,valid});
});
