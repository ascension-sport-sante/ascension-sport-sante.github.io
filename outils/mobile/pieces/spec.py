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
        ('cadre', 220, 810, {'s': (300, 735), 'i': (65, 250, 895, 539), 'copie': [(465, 798, 560, 810, -130)]}),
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

Q = {k: f'{k}_qui-suis-je-{v}' for k, v in (('18', 'ouverture'), ('19', 'metier'), ('20', 'ce-que-je-crois'), ('21', 'sculpteur'), ('22', 'pourquoi-ascension'),
                                             ('23', 'du-ballon'), ('24', 'forme'), ('25', 'engagements'), ('26', 'citation'))}
PHILO = '{lots}/l08/03_ELEMENTS_ORIGINAUX/philosophie/%s/{th}.webp'
PAGES['qsj'] = {'lot': 'l08', 'src': Q['18'], 'pref': 'qsj', 'cont': '#p-coach', 'tot': ['ouv', 'nom'],
 'modules': [('onglet', Q['19'], (386, 316, 638, 398))],
 'images': [('philo21', PHILO % '01-le-corps-une-oeuvre-vivante'), ('philo22', PHILO % '02-pourquoi-ascension')],
 'pieces': [
   # 18 ouverture : arche et anneau du portrait (mesuré) ; nom ; tablette ; ligne finale et sol
   ('ouv', 0, 580, {'mesure': [(510, 424)], 'rr': ((136, 150), (114, 128))}),
   ('nom', 580, 702, {'s': (633, 658), 'i': (165, 603, 694, 80)}),
   ('intro', 702, 1300, {'s': (800, 1200), 'i': (100, 740, 824, 530)}),
   ('fin', 1300, 1536, {'s': (1365, 1405), 'i': (104, 1347, 816, 78)}),
   # 19 histoire : titre ; rangée des onglets (onglets peints effacés, rendus par des boutons) ; panneau de lecture
   ('t19', 0, 305, {'src': Q['19'], 's': (195, 238), 'i': (145, 150, 734, 130)}),
   ('ong', 305, 398, {'src': Q['19'], 's': (306, 316), 'K': 4, 'bouche': [((97, 314, 936, 398), [(88, 96), (357, 364), (641, 652), (933, 940)])]}),
   ('lect', 398, 1536, {'src': Q['19'], 's': (520, 1380), 'i': (100, 449, 824, 985)}),
   # 20 ce que je crois : titre, accroche, source ; une carte par rangée (cellule élargie, anneaux et séparation effacés) ; base
   ('t20', 0, 330, {'src': Q['20'], 's': (218, 256), 'i': (185, 180, 654, 121)}),
   ('acc20', 330, 612, {'src': Q['20'], 's': (400, 560), 'i': (138, 363, 748, 230)}),
   ('src20', 612, 856, {'src': Q['20'], 's': (680, 800), 'i': (138, 650, 748, 183)}),
   ('carte', 856, 1100, {'src': Q['20'], 's': (960, 1060), 'i': (130, 895, 770, 180),
                         'copie': [(474, 856, 536, 1100, -112), (270, 872, 352, 952, 110), (674, 872, 756, 952, -110)]}),
   ('b20', 1348, 1536, {'src': Q['20']}),
   # 21 et 22 : titre ; cadre de l'illustration (plus haut sur téléphone) ; tablette de texte
   ('t21', 0, 226, {'src': Q['21'], 's': (113, 148), 'i': (175, 70, 674, 122)}),
   ('vue21', 226, 778, {'src': Q['21']}),
   ('txt21', 778, 1536, {'src': Q['21'], 's': (880, 1300), 'i': (136, 810, 746, 510)}),
   ('t22', 0, 328, {'src': Q['22'], 's': (222, 255), 'i': (190, 185, 644, 106)}),
   ('vue22', 328, 800, {'src': Q['22']}),
   ('txt22', 800, 1536, {'src': Q['22'], 's': (900, 1380), 'i': (114, 833, 798, 608)}),
   # 23 du ballon : titre ; grand panneau du carrousel (le drap et le ballon restent en bas)
   ('t23', 0, 252, {'src': Q['23'], 's': (113, 138), 'i': (158, 78, 708, 113)}),
   ('pano', 252, 1536, {'src': Q['23'], 's': (380, 1250), 'i': (90, 294, 844, 1050)}),
   # 24 formé : titre ; trois diplômes (anneau rendu à part) ; sous-titre ; expériences (rangée élargie) ; dernière + base
   ('t24', 0, 219, {'src': Q['24'], 's': (108, 145), 'i': (150, 90, 724, 100)}),
   ('dip1', 219, 406, {'src': Q['24'], 's': (290, 350), 'i': (270, 248, 650, 130), 'anneaux': [(173, 313)], 'rr': ((66, 78), (55, 66)), 'dx': 300}),
   ('dip2', 406, 588, {'src': Q['24'], 'modele': 1, 's': (470, 530), 'i': (270, 430, 650, 130), 'anneaux': [(173, 495)], 'rr': ((66, 78), (55, 66)), 'dx': 300}),
   ('dip3', 588, 776, {'src': Q['24'], 's': (655, 715), 'i': (270, 614, 650, 130), 'anneaux': [(173, 679)], 'rr': ((66, 78), (55, 66)), 'dx': 300}),
   ('sous24', 776, 862, {'src': Q['24'], 's': (793, 841), 'K': 0, 'v': 'stretch', 'i': (140, 793, 744, 48)}),
   ('exp', 862, 1042, {'src': Q['24'], 's': (920, 990), 'i': (87, 890, 850, 123), 'copie': [(480, 862, 540, 1042, -112)]}),
   ('exp5', 1218, 1536, {'src': Q['24'], 's': (1290, 1370), 'i': (240, 1253, 545, 135)}),
   # 25 engagements : titre aux phares ; une rangée (8 accordéons) ; sous-titre ; base
   ('t25', 0, 240, {'src': Q['25'], 's': (118, 130), 'K': 4, 'i': (215, 60, 594, 138)}),
   ('rang', 385, 523, {'src': Q['25'], 's': (430, 480), 'i': (62, 407, 900, 90)}),
   ('sous25', 806, 938, {'src': Q['25'], 's': (826, 906), 'K': 0, 'v': 'stretch', 'i': (110, 826, 804, 80)}),
   ('b25', 1490, 1536, {'src': Q['25']}),
   # 26 citation
   ('cit', 0, 1024, {'src': Q['26'], 's': (620, 780), 'i': (155, 205, 714, 615)}),
 ]}

# Lot 09 : pages restantes (Être appelé, FAQ, 4 pages santé, pages légales) et pied de page commun
PAGES['pied'] = {'lot': 'l09', 'src': '40_pied-de-page', 'pref': 'pied', 'cont': 'footer.pied', 'sel': 'footer.pied', 'tot': [], 'pieces': [
    # identité (logo, phrase) ; trois rangées de navigation (accordéons) ; bandeau rouge (contact) ; panneau des mentions ; frise et sol
    ('ident', 0, 338, {'s': (90, 270), 'i': (60, 64, 904, 223)}),
    ('nav1', 338, 451, {'s': (378, 420), 'i': (70, 369, 884, 60)}),
    ('nav2', 451, 553, {'s': (488, 532), 'i': (70, 480, 884, 60)}),
    ('nav3', 553, 658, {'s': (592, 634), 'i': (70, 582, 884, 60)}),
    ('cta', 658, 782, {'s': (700, 740), 'K': 0, 'v': 'stretch', 'i': (64, 686, 896, 68)}),
    ('ment', 782, 1360, {'s': (870, 1280), 'i': (60, 835, 904, 475)}),
    ('socle', 1360, 1536, {}),
]}
PAGES['appel'] = {'lot': 'l09', 'src': '27_etre-appele', 'pref': 'app', 'cont': '#p-reserver', 'tot': ['haut', 'titre', 'intro'], 'pieces': [
    ('haut', 0, 185, {}),
    ('titre', 185, 347, {'s': (250, 272), 'K': 6, 'i': (120, 215, 784, 100)}),
    ('intro', 347, 503, {'s': (390, 460), 'i': (52, 378, 920, 100)}),
    ('form', 503, 812, {'s': (560, 760), 'i': (52, 544, 920, 239)}),
    # deux rangées de deux tablettes (cartes) ; deux plaques (appel, mention)
    ('cartes1', 812, 1002, {'s': (870, 950), 'i': (53, 842, 918, 135)}),
    ('cartes2', 1002, 1197, {'s': (1060, 1140), 'i': (53, 1036, 918, 135)}),
    ('tel1', 1197, 1335, {'s': (1250, 1300), 'i': (63, 1238, 898, 76)}),
    ('tel2', 1335, 1473, {'s': (1385, 1430), 'i': (63, 1374, 898, 71)}),
    ('base', 1473, 1536, {}),
]}
PAGES['faq'] = {'lot': 'l09', 'src': '28_questions-frequentes', 'pref': 'faq', 'cont': ':is(#p-questions,main#contenu)', 'tot': ['haut', 'titre'], 'pieces': [
    ('haut', 0, 192, {}),
    ('titre', 192, 383, {'s': (258, 318), 'i': (110, 220, 804, 130)}),
    ('acc', 383, 1408, {'s': (480, 1320), 'i': (65, 443, 894, 940)}),
    ('base', 1408, 1536, {}),
]}
S30, S31, S32 = '30_pour-qui', '31_comment-ca-se-passe-sante', '32_sources'
PAGES['sante'] = {'lot': 'l09', 'src': S30, 'pref': 'sa', 'cont': 'main#contenu', 'tot': [], 'pieces': [
    # 30 pour qui : titre ; liste des situations ; encadré du médecin ; sol (sandales)
    ('t30', 0, 215, {'s': (100, 124), 'K': 6, 'i': (160, 60, 704, 110)}),
    ('pq', 215, 920, {'s': (300, 840), 'i': (110, 260, 804, 634)}),
    ('pq2', 920, 1322, {'s': (990, 1095), 'i': (110, 974, 780, 300)}),
    ('b30', 1322, 1536, {}),
    # 31 comment ça se passe : titre ; une tablette par étape (la 3e sert aux trois premières, la 4e garde les fougères) ; bassin
    ('t31', 0, 250, {'src': S31, 's': (118, 160), 'i': (190, 96, 644, 116)}),
    ('et', 805, 1078, {'src': S31, 's': (870, 1010), 'i': (112, 842, 800, 199)}),
    ('et4', 1078, 1360, {'src': S31, 's': (1140, 1270), 'i': (112, 1112, 800, 213)}),
    ('b31', 1360, 1536, {'src': S31}),
    # 32 sources : titre ; « rédigé par » ; lecture ; plaque du bouton ; sol (balance, livres)
    ('t32', 0, 214, {'src': S32, 's': (82, 125), 'i': (116, 56, 792, 142)}),
    ('info', 214, 364, {'src': S32, 's': (275, 325), 'i': (66, 264, 892, 74)}),
    ('lect', 364, 1227, {'src': S32, 's': (450, 1150), 'i': (63, 411, 898, 771)}),
    ('btn32', 1227, 1357, {'src': S32, 's': (1262, 1312), 'i': (80, 1253, 855, 67)}),
    ('b32', 1357, 1536, {'src': S32}),
    # 33 signature (carré) : anneau mesuré (plume du site dedans) ; le milieu s'allonge sans répéter le vase ni la chaise
    ('sig', 0, 1024, {'src': '33_signature', 's': (300, 470), 'K': 0, 'v': 'stretch', 'i': (165, 140, 722, 660),
                      'mesure': [(224, 201)], 'rr': ((60, 72), (52, 64))}),
]}


def ouverture(src, ring, rr, t, intro, b1, b2, fin):
    """Ouverture d'une page santé : anneau du médaillon (mesuré), titre, intro, deux plaques de boutons, sol."""
    return [('ouv', 0, t[0], {'src': src, 'mesure': [ring], 'rr': rr}),
            ('titre', t[0], t[1], {'src': src, 's': t[2], 'i': t[3]}),
            ('intro', t[1], intro[0], {'src': src, 's': intro[1], 'i': intro[2]}),
            ('btn1', intro[0], b1[0], {'src': src, 's': b1[1], 'i': b1[2]}),
            ('btn2', b1[0], b2[0], {'src': src, 's': b2[1], 'i': b2[2]}),
            ('base', b2[0], fin, {'src': src})]


PAGES['ordo'] = {'lot': 'l09', 'src': '29_sport-sur-ordonnance-ouverture', 'pref': 'ordo', 'cont': 'main#contenu', 'tot': ['ouv', 'titre', 'intro'],
                 'pieces': ouverture('29_sport-sur-ordonnance-ouverture', (512, 349), ((145, 165), (124, 143)),
                                     (505, 683, (570, 612), (112, 539, 800, 102)), (1117, (760, 1040), (60, 722, 904, 360)),
                                     (1262, (1180, 1220), (70, 1166, 884, 67)), (1407, (1325, 1365), (70, 1310, 884, 65)), 1536)}
PAGES['dos'] = {'lot': 'l09', 'src': '34_mal-de-dos-ouverture', 'pref': 'dos', 'cont': 'main#contenu', 'tot': ['ouv', 'titre', 'intro'],
                'pieces': ouverture('34_mal-de-dos-ouverture', (512, 365), ((136, 156), (117, 138)),
                                    (517, 705, (595, 650), (112, 555, 800, 130)), (1195, (800, 1120), (60, 762, 904, 400)),
                                    (1340, (1245, 1290), (70, 1230, 884, 75)), (1488, (1395, 1440), (70, 1379, 884, 78)), 1536)}
PAGES['rep'] = {'lot': 'l09', 'src': '35_reprise-ouverture', 'pref': 'rep', 'cont': 'main#contenu', 'tot': ['ouv', 'titre', 'intro'],
                'pieces': ouverture('35_reprise-ouverture', (506, 365), ((134, 155), (111, 131)),
                                    (512, 700, (572, 622), (134, 547, 750, 110)), (1112, (780, 1040), (83, 731, 858, 342)),
                                    (1228, (1148, 1190), (90, 1136, 844, 63)), (1350, (1268, 1312), (90, 1257, 844, 64)), 1536)}
S37, S38 = '37_apres-60-ans-oms', '38_apres-60-ans-parent'
PAGES['sen'] = {'lot': 'l09', 'src': '36_apres-60-ans-ouverture', 'pref': 'sen', 'cont': 'main#contenu', 'tot': ['ouv', 'titre', 'intro'],
                'pieces': ouverture('36_apres-60-ans-ouverture', (509, 335), ((135, 155), (111, 132)),
                                    (483, 667, (552, 596), (135, 515, 754, 112)), (1118, (760, 1060), (97, 709, 834, 370)),
                                    (1247, (1162, 1205), (115, 1151, 794, 62)), (1358, (1288, 1330), (115, 1278, 794, 60)), 1536) + [
    # 37 OMS : titre ; intro ; lecture ; plaque du bouton ; suite ; sol
    ('t37', 0, 232, {'src': S37, 's': (75, 122), 'i': (110, 65, 804, 123)}),
    ('in37', 232, 397, {'src': S37, 's': (290, 340), 'i': (65, 272, 894, 84)}),
    ('lect37', 397, 867, {'src': S37, 's': (480, 800), 'i': (65, 445, 894, 375)}),
    ('btn37', 867, 1005, {'src': S37, 's': (915, 960), 'i': (80, 908, 864, 59)}),
    ('suite37', 1005, 1370, {'src': S37, 's': (1080, 1300), 'i': (65, 1047, 894, 286)}),
    ('b37', 1370, 1536, {'src': S37}),
    # 38 pour un parent (carré) : titre sous l'arche ; une rangée (sert aux 4 questions, s'allonge sans répéter le paysage) ; plaque rouge ; sol
    ('t38', 0, 262, {'src': S38, 's': (128, 182), 'K': 0, 'v': 'stretch', 'i': (220, 100, 584, 110)}),
    ('q', 365, 477, {'src': S38, 's': (392, 452), 'K': 0, 'v': 'stretch', 'i': (175, 395, 674, 57)}),
    ('cta', 703, 870, {'src': S38, 's': (760, 810), 'i': (182, 746, 660, 78)}),
    ('b38', 870, 1024, {'src': S38}),
]}
PAGES['legal'] = {'lot': 'l09', 'src': '39_pages-legales', 'pref': 'leg', 'cont': ':is(#p-mentions,#p-confidentialite,#p-cgv)', 'tot': ['haut', 'titre', 'lect'], 'pieces': [
    ('haut', 0, 190, {}),
    ('titre', 190, 375, {'s': (260, 312), 'i': (110, 220, 804, 123)}),
    ('lect', 375, 1495, {'s': (480, 1400), 'i': (64, 425, 896, 1023)}),
    ('base', 1495, 1536, {}),
]}
