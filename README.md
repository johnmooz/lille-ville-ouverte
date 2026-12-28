# Lille Ville Ouverte

Page du jeu : https://johnmooz.github.io/lille-ville-ouverte/

Portail : https://johnmooz.github.io/news/

## Application iPhone et iPad

`Lille_Ville_Ouverte_iPhone.ipa` est fabriqué par `python3 ios/construire-ipa.py` (Python et Pillow, sans Mac). Après une modification de `jeu/`, augmenter `version` dans `ios/app.json` et relancer ce script. L'IPA n'est pas signé : Sideloadly ou AltStore le signe à l'installation. `ios/programme-ios` est `ios/Application.swift` compilé avec Xcode ; il ne change pas quand le jeu change.
