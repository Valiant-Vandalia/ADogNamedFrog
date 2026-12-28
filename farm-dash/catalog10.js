// Fixed IDs are part of the save format. Existing numeric positions remain reserved.
window.FarmCatalog10=[
 ['Farmhand',[
 ['Red gingham bandana',40,'neck'],['Blue work scarf',50,'neck'],['Farmer’s straw hat',100,'hat'],['Sunflower bonnet',120,'hat'],
 ['Denim cap',125,'hat'],['Leather farm collar',150,'neck'],['Brass bell collar',175,'neck'],['Hayseed neckerchief',175,'neck'],
 ['Apple orchard hat',200,'hat'],['Patched work cap',225,'hat'],['Harvest vest',300,'body'],['Barn foreman vest',450,'body']]],
 ['Appalachian',[
 ['Mountain laurel pin',60,'pin'],['Dogwood blossom',75,'pin'],['Goldenrod sprig',80,'pin'],['Bluegrass bow tie',100,'neck'],
 ['Mountain plaid scarf',125,'neck'],['Coalfield work cap',175,'hat'],['Mountaineer’s hat',200,'hat'],['Fiddle-player’s bow tie',225,'neck'],
 ['Wildflower crown',250,'crown'],['Mountain explorer pack',300,'back'],['Autumn mountain shawl',350,'body'],['Appalachian storyteller coat',500,'body']]],
 ['Racing',[
 ['Red racing headband',60,'band'],['Checkered neckerchief',100,'neck'],['Vintage racing goggles',125,'face'],['Number one bib',150,'body'],
 ['Blue speed scarf',175,'neck'],['Vintage racing cap',200,'hat'],['Bronze medal',225,'medal'],['Silver medal',275,'medal'],
 ['Gold medal',350,'medal'],['Checkered champion’s cape',400,'back'],['Victory wreath',500,'crown'],['Grand champion jacket',750,'body']]],
 ['Autumn',[
 ['Maple leaf pin',40,'pin'],['Acorn charm',60,'pin'],['Pumpkin bow tie',80,'neck'],['Autumn leaf crown',100,'crown'],
 ['Pumpkin cap',150,'hat'],['Harvest ribbon',175,'neck'],['Knitted orange scarf',200,'neck'],['Scarecrow hat',225,'hat'],
 ['Apple basket pack',250,'back'],['Harvest festival cape',300,'back'],['Patchwork harvest vest',450,'body'],['King of Autumn crown',600,'crown']]],
 ['Pond & Pasture',[
 ['Lily pad pin',50,'pin'],['Daisy collar',75,'neck'],['Pond blossom',100,'pin'],['Duckling bow tie',125,'neck'],
 ['Water lily hat',150,'hat'],['Butterfly clip',175,'pin'],['Fishing hat',200,'hat'],['Dragonfly pin',225,'pin'],
 ['Clover crown',250,'crown'],['Meadow flower garland',300,'crown'],['Pond explorer vest',400,'body'],['Golden lily crown',550,'crown']]],
 ['Storybook',[
 ['Storybook bow',75,'neck'],['Little reader’s spectacles',100,'face'],['Pencil behind the ear',125,'pin'],['Author’s bow tie',150,'neck'],
 ['Illustrator’s beret',200,'hat'],['Storybook satchel',250,'back'],['Bedtime cap',275,'hat'],['Little adventurer’s cape',300,'back'],
 ['Storyteller’s spectacles',350,'face'],['Golden paw collar',500,'neck'],['Royal storybook crown',750,'crown'],['Sirius’s signature outfit',1000,'body']]]
];
// IDs 0–14 are the original shop, 15–18 are the original mastery rewards.
window.FarmItems10=window.FarmCatalog10.flatMap(([group,items],g)=>items.map(([name,price,kind],i)=>({
 name,price,kind,group,id:['farmhand','appalachian','racing','autumn','pond','storybook'][g]+'-'+String(i+1).padStart(2,'0'),src:'shop-art/'+String(g*12+i).padStart(2,'0')+'.webp'
})));
