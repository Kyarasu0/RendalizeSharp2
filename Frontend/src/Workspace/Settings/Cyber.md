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
defaultPage: Page(title=show)
defaultLayout: columns
defaultCard: NormalCard(background=surface, color=text, font=body, fontSize=body, padding=large, align=left)
defaultParagraph: Paragraph(color=text, font=body, fontSize=body, align=left)
titleSize: heading
serviceName: Rendalize

## line
##: h1(color=text, font=title, fontSize=heading, align=left)
###: h2(color=text, font=title, fontSize=large, align=left)
####: h3(color=text, font=title, fontSize=body, align=left)
-: CheckList(group, color=primary, font=body, fontSize=body, align=left)
*: BulletList(group, color=primary, font=body, fontSize=body, align=left)
+: IconList(group, icon=Sparkles, color=primary, font=body, fontSize=body, align=left)
>: IconList(group, icon=ArrowRight, color=accent, font=body, fontSize=body, align=left)

## wrap
==,==: Marker(color=yellow)
!!,!!: Marker(color=red)
<<,>>: Marker(color=blue)
:,:: Icon(color=text)
```,```: CodeBlock(block, color=text, font=mono, fontSize=small, align=left)
time|,|: Timeline(block, rows=5, color=text, font=body, fontSize=body, align=left)
[[,]]: ProjectsList(block, columns=2, color=text, font=body, fontSize=body, align=left)

## keys
1: DrumRoll > Confetti
2: Confetti
3: DrumRoll
4: OverlayImage(src=Samples/Images/star.svg, x=50%, y=45%, width=25%, duration=2500)
