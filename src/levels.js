export const STAGES=['Training Chambers','Hidden Vault','Master Chambers'];

// # wall, . target, @ explorer, $ crate, k key, D door, s plate, G gate, x pillar.
export const LEVELS=[
 {name:'First Steps', note:'Push the crate onto the marked tile.', rows:[
  '#######','#     #','# @$ .#','#     #','#######']},
 {name:'Around the Bend', note:'Walk around the crate to push it from another side.', rows:[
  '#######','#     #','# @ $ #','#   . #','#     #','#######']},
 {name:'Twin Seals', note:'Fill both targets to open the chamber.', rows:[
  '########','#      #','# .  . #','# $  $ #','#   @  #','########']},
 {name:'Stone Island', note:'Use the lanes on both sides of the pillar.', rows:[
  '########','#  .   #','#   x  #','# .$   #','#   $@ #','#      #','########']},
 {name:'Corner Study', note:'Plan a route around the inside wall.', rows:[
  '#########','# .     #','#  ##   #','#  $ $ .#','# @     #','#########']},
 {name:'Amber Key', note:'Collect the amber key, then walk into the locked door.', rows:[
  '#########','# k #   #','# @ #   #','#  $D . #','#   #   #','#########']},
 {name:'Side Passage', note:'Find the key before guiding the crate through the door.', rows:[
  '#########','#  k#   #','# x #   #','# @$D . #','#   #   #','#   #   #','#########']},
 {name:'The Storehouse', note:'Leave room to get behind both crates.', rows:[
  '##########','# k  #  .#','# $ x#   #','#  @ D   #','#  $ #   #','#    # . #','##########']},
 {name:'Divided Hall', note:'Open the passage before sending crates through.', rows:[
  '##########','#  k # . #','#  $ x   #','# @  D   #','#  $ # . #','#    #   #','##########']},
 {name:'The Long Turn', note:'Look for a place to turn each crate.', rows:[
  '##########','#   #  . #','# k #    #','# $ D    #','#   #  x #','# @ $  . #','##########']},
 {name:'The First Plate', note:'Step on the cyan plate to latch the gate open.', rows:[
  '#########','#  s#   #','# @ #   #','#   G   #','# $ # . #','#   #   #','#########']},
 {name:'Crossing Lines', note:'The plate opens the gate. Keep a lane clear for the second crate.', rows:[
  '##########','# s  # . #','#  $ #   #','# @  G   #','# $  # . #','#    #   #','##########']},
 {name:'Three Offerings', note:'Push the crates in an order that preserves your route.', rows:[
  '##########','#  s # . #','# $$#    #','# @  G . #','#  $ #   #','#    # . #','##########']},
 {name:'The Inner Lock', note:'Use both mechanisms, then clear the vault’s three targets.', rows:[
  '###########','# k #   . #','# $$D     #','# @ #  x .#','#  s# $   #','#   G  .  #','###########']},
 {name:'The Last Vault', note:'Open both routes and clear all three seals.', rows:[
  '###########','#    #    #','# $ kD  . #','#  $ ######','# @ x#    #','#  s G $  #','#    #.  .#','###########']}
];
