const art = {
  Wave: [
    "     ##  ##",
    "  ## #y##yy# #",
    " #yy##y##yy##y#",
    "  #yy#yy#yy#yy#",
    "  #yy#yy#yy#yy#",
    "   #yyyyyyyyyy#",
    " # #yyyyyyyyyo#",
    " #y#yyyyyyyyyo#",
    " #yyyyyyyyyyo#",
    "  #yyyyyyyyyo#",
    "   #yyyyyyoo#",
    "    #oooooo#",
    "     ######",
  ],
  Jump: [
    "      ##",
    "     #gg#",
    "    #glgg#",
    "   #gllggg#",
    "  #gllllggg#",
    " #gllllllggg#",
    "#ggggllgggggg#",
    " ####llgg####",
    "    #llgg#",
    "    #gggg#",
    "     ####",
    "     #  #",
    "     #  #",
  ],
  Dance: [
    "     ########",
    "    #ppppppp#",
    "    #pp######",
    "    #p##   #p#",
    "    #p#    #p#",
    "    #p#    #p#",
    "    #p#  ###p#",
    "  ###p# #pppp#",
    " #pppp# #pppd#",
    "#ppppd#  ####",
    "#pppd#",
    " ####",
  ],
  Sit: [
    "   #######",
    "  #ooooooo#",
    "  #oyyyyyy#",
    "  #ooooooo#",
    "  #o#####o#",
    "  #o#   #o#",
    "  #o#####o###",
    "  #oyyyyyyyyo#",
    " #oooooooooo#",
    "#oooooooooo#",
    "#o########o#",
    "#o#      #o#",
    "###      ###",
  ],
  Sleep: [
    "    ####",
    "  ##bb#",
    " #bbb#",
    " #blb#     y",
    "#blbb#    yyy",
    "#blbb#     y",
    "#bbbbb#",
    "#bbbbb##    #",
    " #bbbbbb####b#",
    " #bbbbbbbbbb#",
    "  ##bbbbbbb#",
    "    #######",
  ],
  Wardrobe: [
    "   ###   ###",
    "  #ppp###ppp#",
    " #plppppppppp#",
    "#plppppppppppp#",
    "#ppppppppppppp#",
    " #dpppppppppd#",
    "  ##ppppppp##",
    "   #ppppppp#",
    "   #ppppppp#",
    "   #ppppppp#",
    "   #ddddddd#",
    "    #######",
  ],
};
const colors: Record<string, string> = {
  "#": "#302737",
  y: "#ffdc67",
  o: "#ed9550",
  p: "#b298ff",
  d: "#8361cc",
  l: "#fff7ce",
  b: "#83c5ff",
  g: "#76db91",
};
export function PixelIcon({ name }: { name: keyof typeof art }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" shapeRendering="crispEdges">
      {art[name].map((row, y) =>
        [...row].map((s, x) =>
          s === " " ? null : (
            <rect
              key={x}
              x={x}
              y={y + 1}
              width="1"
              height="1"
              fill={colors[s]}
            />
          ),
        ),
      )}
    </svg>
  );
}
