// Tabs van /skills/website-beveiliging. Alleen geïmporteerd door de clientcomponent WebsiteBeveiligingTabs,
// zodat de teksten één keer in de HTML staan (niet ook in de React-payload van de server).

const websiteBeveiligingTabs = {
  "title": "Wat we controleren en oplossen.",
  "subtitle": "Voor wie het precies wil weten. Dit zijn de zes onderdelen van de volledige scan.",
  "detailsHeading": "Wat we controleren",
  "services": [
    {
      "id": 1,
      "title": "Scan en nulmeting.",
      "description": "We beginnen met een beveiligingsscan. Je krijgt een cijfer van A+ tot F, een lijst met wat eerst moet en een rapport in gewone taal.",
      "details": [
        "Een cijfer en een score per onderdeel.",
        "Een lijst in volgorde van urgentie.",
        "Per punt wat het is, wat er kan gebeuren en wat we eraan doen."
      ]
    },
    {
      "id": 2,
      "title": "Toegang en software.",
      "description": "De meeste hacks beginnen bij een oude plugin of een zwakke inlog. Bij WordPress beveiliging kijken we daarom eerst wie er mag inloggen en of de kern, thema's en plugins up-to-date zijn.",
      "details": [
        "Inlogpagina, gebruikersnamen, formulieren en beheerders.",
        "WordPress of andere software, plug-ins, thema's en bibliotheken."
      ]
    },
    {
      "id": 3,
      "title": "Malware en hacksporen.",
      "description": "We zoeken naar wat er niet hoort te staan: spampagina's, verborgen doorverwijzingen en onbekende beheerders.",
      "details": [
        "Malware en spam.",
        "Gewijzigde bestanden.",
        "Zwarte lijsten voor malware en phishing."
      ]
    },
    {
      "id": 4,
      "title": "Verbinding en firewall.",
      "description": "Je site moet veilig praten met bezoekers. We controleren HTTPS, security headers en firewall-instellingen.",
      "details": [
        "HTTPS en certificaat.",
        "Verouderde versleuteling (TLS 1.0 en 1.1).",
        "Firewall, cookies en subdomeinen."
      ]
    },
    {
      "id": 5,
      "title": "Bestanden, domein en e-mail.",
      "description": "Een vergeten back-upbestand of een open configuratiebestand is een open deur. Ook je domein en e-mail horen erbij.",
      "details": [
        "Gevoelige bestanden, geheime sleutels en instellingen.",
        "Bescherming tegen nagemaakte mail (SPF, DKIM en DMARC).",
        "DNSSEC en registratie."
      ]
    },
    {
      "id": 6,
      "title": "Back-up en herstel.",
      "description": "Gaat er toch iets mis, dan wil je snel terug naar een schone versie. We controleren of er back-ups zijn en of ze bruikbaar zijn.",
      "details": [
        "Externe back-up buiten de hosting.",
        "Een getest herstelplan."
      ]
    }
  ],
  "footerHtml": "<p>Liever zelf aan de slag met WordPress? Lees <a href=\"/blog/wordpress-website-beveiligen\">WordPress beveiligen: 10 tips tegen hackers</a>.</p><p>Liever een nieuwe, technisch schone site? Bekijk <a href=\"/skills/website-laten-maken\">Website laten maken</a>.</p>"
};

export default websiteBeveiligingTabs;
