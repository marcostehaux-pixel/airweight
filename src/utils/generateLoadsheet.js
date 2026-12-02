import jsPDF from 'jspdf'
import logo from '../assets/logo.png'
import { addPassengerEnvelopePage } from '../utilit/passengerEnvelopePdf'

 export default function generateLoadsheet({

isA330SeatMap = false,
a330LoadOk = false,
passengerEffectiveMaxTow,

selectedAircraft,


selectedSeats,

forwardCargo,

aftCargo,

fuel,
tripFuel,
ldw,
zfw,
rw,
tow,
payload,
cg,
zfCg,
zfi,
trim,
toCg,
toi,
landingCg,
li,
cgStatus,
taxiFuel,
extraCrew,

catering,
metarFrom,
metarTo,
effectiveBasicWeight,

effectiveBasicIndex,
forwardSeats,

midSeats,

aftSeats,
fwdAdults,
fwdChildren,
fwdInfants,

midAdults,
midChildren,
midInfants,

aftAdults,
aftChildren,
aftInfants,
flightFrom,
flightTo,

flightNumber,

crewConfiguration

}){
  if (
  isA330SeatMap &&
  (
    a330LoadOk !== true ||
    cgStatus !== true ||
    !Number.isFinite(passengerEffectiveMaxTow) ||
    ![zfw, tow, ldw, rw].every(Number.isFinite) ||
    zfw > selectedAircraft.maxZFW ||
    tow > selectedAircraft.maxTOW ||
    tow > passengerEffectiveMaxTow ||
    ldw > selectedAircraft.maxLW ||
    rw > selectedAircraft.maxRW
  )
) {
  alert('LOADSHEET CANNOT BE GENERATED - A330 LOAD VALIDATION FAILED')
  return
}
const totalAdults =
  fwdAdults + midAdults + aftAdults

const totalChildren =
  fwdChildren + midChildren + aftChildren

const totalInfants =
  fwdInfants + midInfants + aftInfants

const totalPassengers =
  totalAdults +
  totalChildren +
  totalInfants
 const doc = new jsPDF()
 
const currentDate = new Date()

const formattedDate =

currentDate.toLocaleDateString(

'en-GB',

{

timeZone:'UTC'

}

)
function drawRow(

label,

value,

y,

highlight=false

){

doc.setFontSize(

10

)

doc.setTextColor(

120

)

doc.text(

label,

20,

y

)

doc.setFontSize(

10

)

if(

highlight

){

doc.setTextColor(

20,

20,

20

)

doc.setFont(

'helvetica',

'bold'

)

}else{

doc.setTextColor(

40

)

doc.setFont(

'helvetica',

'normal'

)

}

doc.text(

value,

95,

y

)

}
const formattedTime =

currentDate.toLocaleTimeString(

'en-GB',

{

timeZone:'UTC',

hour:'2-digit',

minute:'2-digit'

}

)
doc.setTextColor(255, 255, 255)

doc.setFontSize(20)

doc.text('OPERDAT LOADSHEET', 5, 15)
doc.setFontSize(10)
doc.text(
 'Electronic Loadsheet System',
 5,
 27
)
// RESET COLOR

doc.setTextColor(0, 0, 0)

// AIRCRAFT SECTION

doc.setFontSize(14)

doc.text('Aircraft Information', 20, 20)

doc.setLineWidth(0.5)

doc.line(20, 25, 190, 25)

doc.setFontSize(10)

doc.text(
  `Registration: ${selectedAircraft.registration}`,
  20,
  30
)

doc.text(
  `Aircraft Type: ${selectedAircraft.type}`,
  20,
  35
)
doc.setFontSize(

8

)

doc.setTextColor(

20

)

doc.text(

'PAX DIST',

110,

30

)

doc.setFontSize(

8

)

doc.setTextColor(

30

)

doc.text(

`FWD ${forwardSeats}`,

110,

35

)

doc.text(

`MID ${midSeats}`,

135,

35
)

doc.text(

`AFT ${aftSeats}`,

160,

35

)
doc.setFontSize(8)

doc.setTextColor(20)

doc.text(
'AD',
110,
40
)

doc.text(
'CH',
135,
40
)

doc.text(
'INF',
160,
40
)

doc.setTextColor(30)

doc.text(
`${totalAdults}`,
110,
45
)

doc.text(
`${totalChildren}`,
135,
45
)

doc.text(
`${totalInfants}`,
160,
45
)
doc.setFontSize(

8

)

doc.setTextColor(

20

)

doc.text(

'TOTAL PAX',

175,

40

)

doc.setFontSize(

8

)

doc.setTextColor(

30

)

doc.text(

`${totalPassengers}`,

180,

45

)

doc.setFontSize(

8

)

doc.setTextColor(

20

)

doc.text(

'CARGO DIST',

110,

50

)

doc.setFontSize(

8

)

doc.setTextColor(

30

)

doc.text(

`FWD ${forwardCargo}`,

110,

55

)

doc.text(

`AFT ${aftCargo}`,

140,

55

)

doc.setFontSize(

8

)

doc.setTextColor(

20

)

doc.text(

'TOTAL CARGO',

175,

50

)

doc.setFontSize(

8

)

doc.setTextColor(

30

)

doc.text(

`${

forwardCargo +

aftCargo

} KG`,

175,

55

)
doc.setFontSize(

8

)

doc.setTextColor(

20

)

doc.text(

'CREW',

70,

30

)

doc.text(

'BUFFET',

80,

30

)

doc.setFontSize(

8

)

doc.setTextColor(

30

)

doc.text(

crewConfiguration ||

'-',

73,

35

)

doc.text(

catering

?

'YES'

:

'NO',

82,

35

)
doc.setFontSize(

8

)

doc.setTextColor(

20

)

doc.text(
'FROM',
20,
50
)

doc.text(
flightFrom ||

'',

20,

55

)

doc.text(
'TO',
35,
50
)

doc.text(
flightTo ||

'',

35,

55

)

doc.text(
'FLIGHT',
20,
40
)

doc.text(
flightNumber ||

'',

22,

45

)

doc.setFontSize(

11)

doc.setTextColor(

30

)

// LOAD DATA

doc.setFontSize(12)

drawRow(

'TOTAL FUEL',

`${fuel || 0} kg`,

85

)

drawRow(

'TRIP FUEL',

`${tripFuel || 0} kg`,

105

)
drawRow(

'LW',

`${

Number(

ldw ||

0

).toFixed(

0

)

} kg  MAX ${

selectedAircraft.maxLW

}`,

110,

true

)
drawRow(
  'ARRIVAL FUEL',
  `${
    Number(fuel || 0) -
    Number(taxiFuel || 0) -
    Number(tripFuel || 0)
  } kg`,
  115
)

doc.setTextColor(0, 0, 0)

doc.setFontSize(8)

doc.text(
  `Date UTC: ${formattedDate}`,
  160,
  15
)

doc.text(
  `Time UTC: ${formattedTime}`,
  160,
  20
)

doc.setTextColor(0, 0, 0)
doc.line(20, 60, 190, 60)
doc.text(

'LOADSHEET DATA',

20,

65

)
drawRow(

'DOW',

`${

effectiveBasicWeight ||

0

} kg`,

70

)
drawRow(

'PAYLOAD',

`${

payload.toFixed(

0

)

} kg`,

75

)
drawRow(

'DOW INDEX',

effectiveBasicIndex

?

effectiveBasicIndex.toFixed(

1

)

:

'-',

149

)

drawRow(

'ZFW',

`${

zfw.toFixed(

0

)

} kg  MAX ${

selectedAircraft.maxZFW

}`,

80,

true

)
drawRow(

'RW',

`${rw.toFixed(0)} kg`,

90

)
drawRow(

'TAXI FUEL',

`${

Number(

taxiFuel ||

0

)

} kg`,

95

)
drawRow(

'TOW',

`${

tow.toFixed(

0

)

} kg  MAX ${

selectedAircraft.maxTOW

}`,

100,

true

)

drawRow(

'ZFW CG',

`${

Number(

zfCg

).toFixed(

1

)

}%`,

154,

true

)

drawRow(

'TOW CG',

`${

Number(

toCg

).toFixed(

1

)

}%`,

159,

true

)
if (isA330SeatMap) {
  drawRow(
    'LANDING CG',
    Number.isFinite(landingCg)
      ? `${landingCg.toFixed(1)}%`
      : 'N/A',
    164,
    true
  )
}

drawRow(
  'TRIM',
  Number.isFinite(trim)
    ? Math.abs(trim) < 0.05
      ? '0.0'
      : `${Math.abs(trim).toFixed(1)} ${trim < 0 ? 'DN' : 'UP'}`
    : 'NOT AVAILABLE',
  isA330SeatMap ? 169 : 164,
  true
)
doc.setFontSize(8)


doc.setTextColor(0, 0, 0)
// SIGNATURE

doc.line(120, 245, 190, 245)

doc.setFontSize(8)

doc.text(
  'Captain Signature',
  135,
  248
)
doc.text(
  'DISPATCH RELEASE',
  20,
  235
)

doc.line(20, 245, 90, 245)

doc.text(
  'Dispatcher Signature',
  25,
  248
)
// FOOTER

doc.setFontSize(7)
doc.setTextColor(90, 90, 90)

doc.text(
  'OPERDAT Dispatch System v1.0',
  20,
  289
)

// TRAINING DISCLAIMER

doc.setFontSize(7)
doc.setTextColor(160, 40, 40)

doc.text(
  'FOR TRAINING PURPOSES ONLY - NOT FOR OPERATIONAL USE',
  doc.internal.pageSize.getWidth() / 2,
  293,
  { align: 'center' }
)

// RESTORE TEXT STYLE

doc.setFontSize(8)
doc.setTextColor(70)

if (
typeof metarFrom !==
'undefined'
) {

doc.text(
'METAR DEP',
20,
262
)

doc.text(
String(
metarFrom || '-'
),
20,
268
)

}

if (
typeof metarTo !==
'undefined'
) {

doc.text(
'METAR ARR',
20,
278
)

doc.text(
String(
metarTo || '-'
),
20,
284
)

}

addPassengerEnvelopePage(doc, {
  selectedAircraft,
  flightNumber,
  flightFrom,
  flightTo,
  zfw,
  tow,
  ldw,
  zfCg,
  toCg,
  landingCg,
  zfi,
  toi,
  li
})

doc.save('OPERDAT_LOADSHEET.pdf')


}