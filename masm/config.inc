; ============================================================================
; config.inc - Shared Constants & Fixed-Point Macros
; Target: 16-bit x86 MASM (.MODEL SMALL) / DOSBox VGA Mode 13h
; ============================================================================

; --- VGA Mode 13h Hardware Constants ---
SCREEN_WIDTH    EQU 320         ; VGA Mode 13h ki screen width 320 pixels
SCREEN_HEIGHT   EQU 200         ; VGA Mode 13h ki screen height 200 pixels
VGA_SEGMENT     EQU 0A000h      ; Mode 13h video memory ka segment address (0A000h)
BIOS_SET_MODE   EQU 00h         ; BIOS INT 10h ki sub-function 00h (video mode set karne ke liye)
VGA_MODE_13H    EQU 13h         ; 320x200 256-color graphics mode ka code (13h)
TEXT_MODE_03H   EQU 03h         ; Normal 80x25 text mode ka code (03h)

; --- Fixed-Point Arithmetic Configuration (Signed Q8.8) ---
SCALE_FACTOR    EQU 256         ; Q8.8 scaling mein 1.0 ko 256 se represent kiya jata hai
SCALE_SHIFT     EQU 8           ; Q8.8 fractional bits ki tadaad (8 bits)
MAX_ITER        EQU 48          ; Har pixel ke liye zyada se zyada iterations
ESCAPE_LIMIT    EQU 1024        ; Escape had 4.0 Q8.8 mein (4.0 * 256 = 1024)

; --- Complex Plane Viewport Boundaries (Q8.8 Fixed-Point) ---
; Real axis:      -2.0 to +1.0  ->  -512 to +256 (span = 768)
; Imaginary axis: -1.2 to +1.2  ->  -307 to +307 (span = 614)
RE_MIN          EQU -512        ; Real axis ka shuruati point -2.0 Q8.8 mein
RE_MAX          EQU 256         ; Real axis ka aakhri point +1.0 Q8.8 mein
RE_SPAN         EQU 768         ; Real axis ki kul lambai 3.0 Q8.8 mein
IM_MIN          EQU -307        ; Imaginary axis ka shuruati point -1.2 Q8.8 mein
IM_MAX          EQU 307         ; Imaginary axis ka aakhri point +1.2 Q8.8 mein
IM_SPAN         EQU 614         ; Imaginary axis ki kul unchai 2.4 Q8.8 mein

; --- VGA Default 256-Color Palette Mapping ---
; Colors 32..55 form a continuous 24-hue saturated spectrum in Mode 13h
PALETTE_OFFSET  EQU 32          ; Palette rangon ka shuruati index (32)
PALETTE_SPAN    EQU 24          ; Kul 24 rangon ki cycle range

; ----------------------------------------------------------------------------
; Macro: FIX_SAR8
; Purpose: 32-bit signed DX:AX (Q16.16) ko 8 bits right shift karke 16-bit
;          signed Q8.8 result AX mein nikalta hai (8086 par bits [23..8] leta hai).
; Input:   DX:AX = IMUL ka 32-bit signed product
; Output:  AX    = 16-bit signed Q8.8 result
; ----------------------------------------------------------------------------
FIX_SAR8 MACRO
    MOV AL, AH                  ; Bits [15..8] ko AL mein le aata hai (Q8.8 ka fractional hissa)
    MOV AH, DL                  ; Bits [23..16] ko AH mein le aata hai (Q8.8 ka integer hissa)
ENDM                            ; FIX_SAR8 macro ka end

; ----------------------------------------------------------------------------
; Macro: FIX_MUL8
; Purpose: AX (Q8.8) ko factor (Q8.8) se zarb deta hai aur result ko wapas
;          Q8.8 format mein AX ke andar rakhta hai.
; Input:   AX = pehla Q8.8 number, factor = doosra Q8.8 number (register ya memory)
; Output:  AX = signed Q8.8 result (DX ki value badal jati hai)
; ----------------------------------------------------------------------------
FIX_MUL8 MACRO factor
    IMUL factor                 ; AX * factor ka 32-bit signed result DX:AX mein aata hai
    FIX_SAR8                    ; DX:AX ko 8 bits shift karke wapas Q8.8 result AX mein lata hai
ENDM                            ; FIX_MUL8 macro ka end