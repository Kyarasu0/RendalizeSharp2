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
|: Table(group, color=text, font=body, fontSize=body)

## wrap
==,==: Marker(color=yellow)
!!,!!: Marker(color=red)
<<,>>: Marker(color=blue)
:,:: Icon(color=text)
```,```: CodeBlock(block, color=text, font=mono, fontSize=small, align=left)
$$,$$: Math(block, mode=display, color=text, fontSize=large)
$$,$$: Math(raw, mode=inline, color=text)
time|,|: Timeline(block, rows=5, color=text, font=body, fontSize=body, align=left)
[[,]]: ProjectsList(block, columns=2, color=text, font=body, fontSize=body, align=left)

## keys
1: OverlayImage(src=Samples/Images/drum.svg, x=50%, y=45%, width=22%, duration=4000, shake=on) + Sound(src=Samples/Sounds/drum-roll.ogg)
2: Sound(src=Samples/Sounds/applause.ogg) + OverlayImage(src=Samples/Images/clap.svg, x=50%, y=40%, width=22%, duration=6300, shake=on) + OverlayImage(src=Samples/Images/clap.svg, x=10%, y=85%, width=11%, duration=6300, shake=on) + OverlayImage(src=Samples/Images/clap.svg, x=90%, y=85%, width=11%, duration=6300, shake=on)
3: Confetti
