// Dish, ingredient and plan data shared with /menu/.
window.D={
'kadai-paneer':['Kadai paneer','r',25,'LLL','3 roti',[['Paneer',300],['Capsicum',2]]],
'matar-paneer':['Matar paneer','r',25,'LLL','3 roti',[['Paneer',300],['Green peas, shelled',250]]],
'pbm':['Paneer butter masala','r',24,'LLL','3 roti',[['Paneer',300],['Butter',25],['Fresh cream',100]]],
'paneer-bhurji':['Paneer bhurji','r',24,'LLL','3 roti',[['Paneer',300],['Capsicum',1]]],
'palak-paneer':['Palak paneer','r',24,'LLO','3 roti',[['Paneer',300],['Palak',3]]],
'chole':['Chole chawal','c',23,'LLL','Rice · onion-mooli salad',[['Kabuli chana',200],['Mooli',1]],1],
'gajar-matar':['Gajar matar','r',15,'LLL','',[['Carrot',500],['Green peas, shelled',250]]],
'bhindi-do-pyaza':['Bhindi do pyaza','r',14,'LLL','',[['Bhindi',750]]],
'kurkuri-bhindi':['Kurkuri bhindi','r',14,'LOL','',[['Bhindi',750],['Besan',50]]],
'mix-veg':['Mix veg','r',14,'OLL','',[['Carrot',200],['Green peas, shelled',200],['French beans',200],['Cauliflower',.5]]],
'gawar':['Gawar sabzi','r',14,'OLL','',[['Gawar',500]]],
'kaddu':['Khatta-meetha kaddu','r',12,'OLL','',[['Yellow pumpkin',750]]],
'thori':['Thori (turai) sabzi','r',13,'LOL','',[['Thori (turai)',750]]],
'aloo-gobhi':['Aloo gobhi','r',14,'LOO','',[['Cauliflower',1],['Potato',500]]],
'aloo-matar':['Aloo matar','r',15,'LOO','',[['Potato',500],['Green peas, shelled',250]]],
'patta-gobhi':['Patta gobhi matar','r',14,'OOL','',[['Cabbage',1],['Green peas, shelled',200]]],
'shimla-besan':['Shimla mirch besan','r',16,'OOL','',[['Capsicum',4],['Besan',100]]],
'karela':['Karela fry','r',12,'LOO','',[['Karela',500]]],
'kadai-mushroom':['Kadai mushroom','r',17,'SLL','',[['Button mushroom',400],['Capsicum',1]]],
'soya':['Soya chunk masala','r',25,'SLL','3 roti',[['Soya chunks',150]]],
'bharwa-baingan':['Bharwa baingan','r',13,'LLS','',[['Small baingan',750]]],
'lauki':['Lauki sabzi','r',12,'LSL','',[['Lauki',1]]],
'mooli-bhurji':['Mooli bhurji','r',12,'LSL','',[['Mooli',4]]],
'paneer-paratha':['Paneer paratha','p',24,'---','2 parathas · dahi',[['Paneer',300]]],
'aloo-paratha':['Aloo paratha','p',16,'---','2 parathas · dahi · pickle',[['Potato',1000]]],
'mixveg-paratha':['Mix veg paratha','p',16,'---','2 parathas · dahi',[['Cabbage',.5],['Cauliflower',.5],['Carrot',200]]],
'rajma':['Rajma chawal','c',22,'LOL','Rice · cucumber raita',[['Rajma',200],['Curd',400],['Cucumber',2]],1],
'dal-makhani':['Dal makhani','c',20,'LLO','Rice · salad',[['Whole urad',150],['Rajma',50],['Butter',25],['Fresh cream',100]],1],
'kadhi':['Kadhi chawal','c',15,'LLO','Rice',[['Besan',150],['Curd',500]]],
'dal-tadka':['Dal tadka','c',18,'LLL','Rice · salad',[['Toor dal',200]]],
'dal-fry':['Dal fry','c',18,'LLL','Rice · lemon',[['Toor dal',200]]],
'moong-dal':['Moong dal','c',17,'LOO','Rice · lemon',[['Moong dal',200]]],
'masoor-dal':['Masoor dal','c',17,'LO-','Rice · lemon',[['Masoor dal',200]]],
'tamatar-dal':['Tamatar dal (Andhra style)','c',17,'OOO','Rice',[['Toor dal',200]]],
'lauki-chana-dal':['Lauki chana dal','c',18,'LSL','Rice · lemon',[['Chana dal',150],['Lauki',.5]]],
'veg-pulao':['Veg pulao','c',14,'LLL','Boondi raita',[['Green peas, shelled',200],['Carrot',200],['French beans',250],['Curd',400],['Boondi',1]]]
};
window.side=id=>{const x=D[id];return x[4]||(x[1]==='r'?'3 roti · bowl of dahi':'')};
window.ING={Paneer:['Dairy','g'],Curd:['Dairy','g'],Butter:['Dairy','g'],'Fresh cream':['Dairy','ml'],Capsicum:['Vegetables','pc'],'Green peas, shelled':['Vegetables','g'],Palak:['Vegetables','bunch'],Carrot:['Vegetables','g'],Bhindi:['Vegetables','g'],Cauliflower:['Vegetables','pc'],Potato:['Vegetables','g'],Cabbage:['Vegetables','pc'],Gawar:['Vegetables','g'],'Yellow pumpkin':['Vegetables','g'],'Thori (turai)':['Vegetables','g'],Karela:['Vegetables','g'],'Button mushroom':['Vegetables','g'],'Small baingan':['Vegetables','g'],Lauki:['Vegetables','pc'],Mooli:['Vegetables','pc'],'French beans':['Vegetables','g'],Cucumber:['Vegetables','pc'],Rajma:['Dals and grains','g'],'Kabuli chana':['Dals and grains','g'],'Whole urad':['Dals and grains','g'],'Soya chunks':['Dals and grains','g'],'Toor dal':['Dals and grains','g'],'Moong dal':['Dals and grains','g'],'Masoor dal':['Dals and grains','g'],'Chana dal':['Dals and grains','g'],Besan:['Dals and grains','g'],Atta:['Dals and grains','g'],Rice:['Dals and grains','g'],Boondi:['Dals and grains','pack']};
window.BASICS=[['Onion','3 kg'],['Tomato','3 kg'],['Ginger + garlic','150 g each'],['Green chilli','100 g'],['Coriander','3 bunches'],['Curry leaves','1 bunch'],['Lemon','6'],['Salad cucumber + mooli','4 + 2'],['Ghee (if out)','200 g']];
window.PLAN={A:[['kadai-paneer','gajar-matar'],['aloo-gobhi','rajma'],['shimla-besan','mixveg-paratha'],['paneer-bhurji','moong-dal'],['palak-paneer','kurkuri-bhindi'],['paneer-paratha','veg-pulao']],
 B:[['matar-paneer','gawar'],['gajar-matar','dal-makhani'],['shimla-besan','pbm'],['paneer-bhurji','kadhi'],['kadai-mushroom','aloo-paratha'],['patta-gobhi','dal-tadka']]};
// Onion is tracked like other ingredients: onions per dish from the recipes, about 120 g each.
Object.entries({'kadai-paneer':240,'matar-paneer':240,'pbm':120,'paneer-bhurji':240,'palak-paneer':120,'chole':360,'bhindi-do-pyaza':360,'mix-veg':240,'gawar':120,'thori':120,'aloo-gobhi':120,'aloo-matar':120,'karela':360,'kadai-mushroom':240,'soya':240,'bharwa-baingan':120,'paneer-paratha':120,'rajma':240,'kadhi':120,'dal-tadka':120,'dal-fry':120,'masoor-dal':120,'tamatar-dal':120,'lauki-chana-dal':120,'veg-pulao':120})
  .forEach(([id, g]) => { if (window.D[id]) window.D[id][5].push(['Onion', g]); });
window.ING.Onion = ['Vegetables', 'g'];
window.BASICS = window.BASICS.filter(b => b[0] !== 'Onion');
// Tomato is tracked too: tomatoes per dish from the recipes, about 100 g each.
Object.entries({'kadai-paneer':300,'matar-paneer':300,'pbm':400,'paneer-bhurji':200,'palak-paneer':100,'chole':300,'bhindi-do-pyaza':100,'mix-veg':200,'gawar':100,'thori':200,'aloo-gobhi':100,'aloo-matar':300,'patta-gobhi':100,'kadai-mushroom':300,'soya':300,'bharwa-baingan':100,'lauki':200,'rajma':300,'dal-makhani':300,'dal-tadka':200,'dal-fry':200,'moong-dal':100,'masoor-dal':100,'tamatar-dal':500,'lauki-chana-dal':200})
  .forEach(([id, g]) => { if (window.D[id]) window.D[id][5].push(['Tomato', g]); });
window.ING.Tomato = ['Vegetables', 'g'];
window.BASICS = window.BASICS.filter(b => b[0] !== 'Tomato');
