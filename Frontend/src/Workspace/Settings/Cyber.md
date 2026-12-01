# Setting: Cyber

## theme
background: Aurora
colorPalette: Cyber
fontPalette: Makinas
fontSizePalette: Standard
title: NormalTitle
header: NormalHeader
remote: NormalRemote
transition: Fade
cursor: Sparkle, Glow, TapRipple, Marker
altColorPalette: Standard

## slide
aspectRatio: screen
pageNumber: on
pageNumberSize: small

## page
defaultCard: NormalCard
titleSize: heading
defaultLayout: columns
serviceName: Rendalize

## line
#: LineTitle
##: SubTitle
-: CheckList(group)
*: BulletList(group)
+: IconList(group, icon=Sparkles)
>: IconList(group, icon=ArrowRight, color=accent)

## wrap
==,==: Marker(color=yellow)
!!,!!: Marker(color=red)
<<,>>: Marker(color=blue)
:,:: Icon

## keys
1: DrumRoll > Confetti
2: Confetti
3: DrumRoll
4: OverlayImage(src=Samples/Images/star.svg, x=50%, y=45%, width=25%, duration=2500)
