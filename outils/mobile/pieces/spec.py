"""Bandes de chaque tableau (pixels SOURCE 1024 de large). Pièce : (nom, y0, y1, options)
s : zone extensible [s0, s1) ; i : intérieur [x, y, w, h] (marges du contenu) ;
anneaux : [(cx, cy)] repères approximatifs (cercles mesurés) ; modele : la rangée dont l'anneau est gardé comme calque ; dx : décalage de la plaque recopiée sur l'anneau effacé ;
orn : ornements déplacés sur calque, centré en hauteur sur la plaque : [(x0, y0, x1, y1)] = rectangle entier (Tarifs),
  [(x0, y0, x1, y1, dx)] = rameau doré seul, plaque recopiée à x+dx, [(…, ('relief', sx))] = rameau sculpté, grain pris à x+sx ;
src : autre tableau du lot pour cette pièce ; rr : rayons cherchés (extérieur, intérieur) ; mesure : anneaux mesurés sans effacement (pièce fixe).
pref : préfixe des classes (.m2-<pref>-<pièce>) et variables ; cont : conteneur de la page ; tot : pièces chargées tout de suite (haut de page)."""
P14, P15, P16 = '14_methode-tout-part-de-vous', '15_methode-quatre-parcours', '16_methode-tomber-sept-fois'
RR15 = ((74, 84), (55, 66))
PAGES = {
    'tarifs': {'lot': 'l07', 'src': '17_tarifs', 'pref': 'tar', 'cont': '#p-tarifs', 'tot': ['haut', 'titre'], 'pieces': [
        ('haut', 0, 241, {}),
        ('titre', 241, 425, {'s': (314, 372), 'K': 20, 'i': (175, 266, 674, 128), 'orn': [(30, 258, 121, 403), (903, 258, 994, 403)]}),
        ('aube', 425, 613, {'s': (470, 578), 'i': (220, 443, 752, 152), 'anneaux': [(125, 521)]}),
        ('eclat', 613, 797, {'modele': 1, 's': (658, 762), 'i': (220, 631, 752, 148), 'anneaux': [(125, 705)]}),
        ('zenith', 797, 981, {'s': (842, 946), 'i': (220, 815, 752, 148), 'anneaux': [(125, 889)]}),
        ('eclipse', 981, 1174, {'s': (1026, 1139), 'i': (220, 999, 752, 157), 'anneaux': [(125, 1072)]}),
        ('infos', 1174, 1480, {'s': (1250, 1428), 'i': (70, 1205, 884, 236)}),
        ('socle', 1480, 1536, {}),
    ]},
    'methode': {'lot': 'l06', 'src': '13_methode-ouverture', 'pref': 'meth', 'cont': '#p-methode', 'tot': ['voute', 'cadre', 'titre'], 'pieces': [
        ('voute', 0, 220, {}),
        ('cadre', 220, 810, {'s': (300, 735), 'i': (65, 250, 895, 539)}),
        ('titre', 810, 1015, {'s': (900, 965), 'i': (175, 870, 674, 110), 'orn': [(66, 846, 178, 998, 175), (846, 846, 958, 998, -175)]}),
        ('intro', 1015, 1365, {'s': (1090, 1280), 'i': (86, 1055, 852, 268)}),
        ('relief', 1365, 1536, {}),
        ('titre2', 0, 224, {'src': P14, 's': (98, 165), 'i': (155, 78, 714, 120), 'orn': [(52, 56, 152, 206, 170), (872, 56, 972, 206, -170)]}),
        ('pont', 224, 500, {'src': P14, 'mesure': [(512, 335)], 'rr': ((84, 94), (68, 78))}),
        ('galerie', 500, 1090, {'src': P14, 's': (615, 995), 'i': (75, 555, 874, 490)}),
        ('ordo', 1090, 1390, {'src': P14, 's': (1180, 1300), 'i': (80, 1145, 864, 196)}),
        ('socle', 1390, 1536, {'src': P14}),
        ('titre3', 0, 245, {'src': P15, 's': (135, 190), 'i': (190, 88, 644, 113), 'orn': [(54, 84, 145, 231, ('relief', 300)), (879, 84, 970, 231, ('relief', -300))]}),
        ('eveil', 245, 437, {'src': P15, 's': (290, 397), 'i': (252, 262, 563, 153), 'anneaux': [(155, 343)], 'rr': RR15}),
        ('elan', 437, 624, {'src': P15, 'modele': 1, 's': (482, 584), 'i': (252, 454, 563, 150), 'anneaux': [(155, 529)], 'rr': RR15}),
        ('envol', 624, 812, {'src': P15, 's': (669, 772), 'i': (252, 641, 563, 151), 'anneaux': [(155, 716)], 'rr': RR15}),
        ('plume', 812, 1007, {'src': P15, 's': (857, 967), 'i': (252, 829, 563, 158), 'anneaux': [(155, 905)], 'rr': RR15}),
        ('expl', 1007, 1300, {'src': P15, 's': (1080, 1255), 'i': (78, 1040, 868, 235)}),
        ('frise', 1300, 1536, {'src': P15}),
        ('titre4', 0, 290, {'src': P16, 's': (150, 215), 'i': (175, 115, 674, 141), 'orn': [(94, 100, 192, 274, 170), (832, 100, 930, 274, -170)]}),
        ('intro4', 290, 475, {'src': P16, 's': (344, 420), 'i': (110, 320, 804, 118)}),
        ('galerie4', 475, 1225, {'src': P16, 's': (570, 1135), 'i': (105, 520, 814, 658)}),
        ('postures', 1225, 1536, {'src': P16}),
    ]},
}
