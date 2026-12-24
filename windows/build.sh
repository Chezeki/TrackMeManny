#!/bin/bash
# Builds TrackMeManny.exe for Windows 10 and 11 (64-bit) with Mono's compiler: apt install mono-devel. It runs on the .NET Framework that Windows already has.
# lib/ holds Microsoft's WebView2 files. Set SEED to a backup file to make a private copy with your own data inside.
# -sdk makes it use only what real Windows has. Mono's own library has extras that crash there.
set -e; cd "$(dirname "$0")"; mkdir -p out; R="System.Windows.Forms,System.Drawing,System.Security,System.Web.Extensions"
S=(); [ -n "$SEED" ] && S=(-resource:"$SEED",seed.json)
for f in ../out/read/*; do gzip -9 -c "$f" > "out/$(basename "$f").gz"; S+=(-resource:"out/$(basename "$f").gz","read/$(basename "$f").gz"); done
mcs -sdk:4.7.2-api -nologo -optimize -platform:x64 -target:winexe -win32icon:app.ico -out:out/TrackMeManny.exe -r:$R -r:lib/Microsoft.Web.WebView2.Core.dll -r:lib/Microsoft.Web.WebView2.WinForms.dll \
  -resource:../out/app.html,app.html "${S[@]}" $(for d in lib/*.dll; do echo -resource:$d,$(basename $d); done) App.cs Link.cs Store.cs Pics.cs
rm -f out/*.gz; ls -l out/TrackMeManny.exe
