
import loginAircraft from './assets/login-aircraft.png'
import { useState } from 'react'
import operdatLogo from './assets/airweight-Logo.png'
import passengerImage from './assets/passenger2026.png'
import freighterImage from './assets/freighter2026.png'
import flightPlanningImage from './assets/planingmiss4.png'
import weatherImage from './assets/weather2026.png'
export default function Landing({ onSignIn, onOpenTraining }) {
  const [language, setLanguage] = useState('en')

  const t = (en, es) => language === 'en' ? en : es

  const buttonStyle = {
    background: '#1769e8',
    color: '#fff',
    border: 0,
    borderRadius: 8,
    padding: '13px 22px',
    fontWeight: 700,
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block'
  }

  return (
    <main
  lang={language}
  translate="yes"
  style={{
    minHeight: '100vh',
    background: '#071629',
    color: '#fff',
    fontFamily: 'Inter, Arial, sans-serif'
  }}
>
        
<nav style={{
  position: 'sticky',
  top: 0,
  zIndex: 1000,
  background: 'rgba(8, 26, 48, 0.96)',
  padding: '13px 20px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 22,
  borderBottom: '1px solid #28486c',
  boxShadow: '0 4px 16px rgba(0,0,0,0.15)'
}}>
 {[
  [t('Home', 'Inicio'), '#inicio'],
  [t('Benefits', 'Beneficios'), '#beneficios'],
  [t('How it works', 'Cómo funciona'), '#funcionamiento'],
  [t('Weather', 'Meteorología'), '#meteorologia'],
  [t('Platform', 'Plataforma'), '#plataforma'],
  ['Training', '#training'],
  [t('About us', 'Nosotros'), '#nosotros'],
[t('Europe', 'Europa'), '#european-representative'],
[t('Contact', 'Contacto'), '#contacto']
].map(([label, link]) => (
    <a
      key={link}
      href={link}
      onClick={(e) => {
        if (label === 'Training') {
          e.preventDefault()
          onOpenTraining()
        }
      }}
      style={{
        color: '#ffffff',
        textDecoration: 'none',
        fontSize: 13,
        fontWeight: 600,
        whiteSpace: 'nowrap'
      }}
    >
            {label}
    </a>
  ))}

  {/* LANGUAGE SELECTOR */}
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginLeft: '10px'
  }}>
    {['en', 'es'].map((lang) => (
      <button
        key={lang}
        type="button"
        onClick={() => setLanguage(lang)}
        style={{
          background: language === lang ? '#1769e8' : 'transparent',
          color: '#ffffff',
          border: '1px solid #45617e',
          borderRadius: '6px',
          padding: '6px 10px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 700
        }}
      >
        {lang.toUpperCase()}
      </button>
    ))}
  </div>
</nav>

      <header style={{
        padding: '18px 6%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 20
      }}>
        <img
          src={operdatLogo}
          alt="OPERDAT"
          style={{ width: 190, maxWidth: '50%' }}
        />
        <button onClick={onSignIn} style={buttonStyle}>
          Iniciar sesión
        </button>
      </header>

      
<section id="inicio" style={{
  padding: '85px 6%',
  backgroundImage: `linear-gradient(90deg, #071629 12%, rgba(7,22,41,.86) 58%, rgba(7,22,41,.45)), url(${loginAircraft})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center'
}}>
  <div style={{ maxWidth: 740 }}>
    <p style={{
      color: '#6faaff',
      fontWeight: 700,
      letterSpacing: 2
    }}>
      FLIGHT OPERATIONS PLATFORM
    </p>

    <h1 style={{
      fontSize: 'clamp(34px, 5vw, 64px)',
      lineHeight: 1.12
    }}>
      {t(
        'Smart technology for aviation operations',
        'Tecnología inteligente para operaciones aeronáuticas'
      )}
    </h1>

    <p style={{
      fontSize: 19,
      lineHeight: 1.7,
      color: '#d2dfef'
    }}>
      {t(
        'OPERDAT is a web-based aircraft weight and balance platform for passenger and cargo aircraft, designed to support flight operations management and aviation training.',
        'OPERDAT es una plataforma web de peso y balance para aeronaves de pasajeros y carga, diseñada para apoyar la gestión operativa y el entrenamiento aeronáutico.'
      )}
    </p>

    <a
      href={`https://wa.me/5492236000305?text=${encodeURIComponent(
        t(
          'Hello, I am interested in OPERDAT and would like to request a platform demonstration.',
          'Hola, me interesa conocer OPERDAT y quisiera solicitar una demostración de la plataforma.'
        )
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      style={buttonStyle}
    >
      {t(
        'Request a demo via WhatsApp',
        'Solicitar demostración por WhatsApp'
      )}
    </a>
  </div>
</section>



<section style={{
  padding: '65px 6%',
  background: '#0b2039',
  color: '#ffffff'
}}>
  <div style={{
    maxWidth: 1100,
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 45,
    alignItems: 'center'
  }}>
    <div>
      <p style={{
        color: '#6faaff',
        fontWeight: 700,
        letterSpacing: 2,
        fontSize: 12
      }}>
        {t('THE CHALLENGE', 'EL DESAFÍO')}
      </p>

      <h2 style={{
        fontSize: 'clamp(28px, 3vw, 42px)',
        lineHeight: 1.2
      }}>
        {t(
          'In aviation, knowing an aircraft’s weight is not enough.',
          'En aviación, no alcanza con conocer el peso de un avión.'
        )}
      </h2>

      <p style={{
        color: '#c5d4e6',
        fontSize: 17,
        lineHeight: 1.8
      }}>
        {t(
          'The distribution of passengers, baggage, cargo and fuel affects an aircraft’s center of gravity.',
          'La distribución de pasajeros, equipaje, carga y combustible modifica el centro de gravedad de una aeronave.'
        )}
      </p>

      <p style={{
        color: '#c5d4e6',
        fontSize: 17,
        lineHeight: 1.8
      }}>
        {t(
          'Safe operations require verifying that aircraft weights and center of gravity remain within the established limits for each aircraft.',
          'Una operación segura requiere comprobar que los pesos y el centro de gravedad permanezcan dentro de los límites establecidos para cada aeronave.'
        )}
      </p>
    </div>

    <div style={{
      background: '#122e4e',
      border: '1px solid #28486c',
      borderRadius: 16,
      padding: 32
    }}>
      <h3 style={{
        fontSize: 23,
        marginTop: 0
      }}>
        {t('The OPERDAT Solution', 'La solución OPERDAT')}
      </h3>

      <p style={{
        color: '#d2dfef',
        lineHeight: 1.8
      }}>
        {t(
          'A platform that brings together aircraft technical data, weight and balance calculations, limit verification and documentation generation in a single environment.',
          'Una plataforma que reúne datos técnicos de aeronaves, cálculos de peso y balance, verificación de límites y generación de documentación en un mismo entorno.'
        )}
      </p>

      <p style={{
        color: '#75b4ff',
        fontWeight: 700,
        marginBottom: 0
      }}>
        {t(
          'From aircraft data to loadsheet.',
          'Desde los datos de la aeronave hasta la hoja de carga.'
        )}
      </p>
    </div>
  </div>
</section>


     
<section style={{
  padding: '70px 6%',
  background: '#f4f7fb',
  color: '#15253a'
}}>
  <h2 style={{ fontSize: 32 }}>
    {t(
      'One Platform. Two Solutions.',
      'Una plataforma. Dos soluciones.'
    )}
  </h2>

  <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 22
  }}>
    {[
      {
        title: 'OPERDAT Training',
        description: t(
          'Practical training tools for aviation schools, academies and aeronautical training centers.',
          'Herramientas de práctica para escuelas, academias y centros de instrucción aeronáutica.'
        )
      },
      {
        title: 'OPERDAT Operations',
        description: t(
          'Weight and balance solutions for passenger and cargo aircraft operators.',
          'Soluciones de peso y balance para operadores de aeronaves de pasajeros y carga.'
        )
      }
    ].map(item => (
      <article key={item.title} style={{
        background: '#fff',
        padding: 30,
        borderRadius: 14,
        boxShadow: '0 8px 25px rgba(0,0,0,.06)'
      }}>
        <h3>{item.title}</h3>
        <p style={{ lineHeight: 1.7 }}>
          {item.description}
        </p>
      </article>
    ))}
  </div>
</section>

        
<section
  id="training"
  style={{
    padding: '65px 6%',
    background: '#081a30',
    color: '#ffffff',
    textAlign: 'center'
  }}
>
  <div style={{
    maxWidth: 850,
    margin: '0 auto'
  }}>
    <p style={{
      color: '#75b4ff',
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: 2
    }}>
      OPERDAT TRAINING
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 4vw, 42px)',
      marginBottom: 18
    }}>
      {t(
        'Flight Operations Training',
        'Entrenamiento en operaciones de vuelo'
      )}
    </h2>

    <p style={{
      color: '#c8d7e8',
      fontSize: 17,
      lineHeight: 1.8,
      marginBottom: 30
    }}>
      {t(
        'A simulation platform for pilots, flight dispatchers and aviation training centers. Practice Flight Planning and Takeoff Performance for the Boeing 737-800W, as well as Weight and Balance for passenger and freighter aircraft. Generate Operational Flight Plans (OFPs) and loadsheets to develop comprehensive flight operations training exercises.',
        'Una plataforma de simulación para pilotos, despachantes y centros de instrucción aeronáutica. Practicá Flight Planning, Takeoff Performance para Boeing 737-800W y peso y balance de aeronaves Passenger y Freighter. Generá OFP y loadsheets para desarrollar ejercicios integrales de operaciones de vuelo.'
      )}
    </p>

    <button
      type="button"
      onClick={onOpenTraining}
      style={buttonStyle}
    >
      {t(
        'Explore OPERDAT Training →',
        'Conocer OPERDAT Training →'
      )}
    </button>
  </div>
</section>

<section id="beneficios" style={{
  padding: '75px 6%',
  background: '#ffffff',
  color: '#15253a'
}}>
  <div style={{
    maxWidth: 1150,
    margin: '0 auto'
  }}>
    <p style={{
      color: '#1769e8',
      fontWeight: 700,
      letterSpacing: 2,
      fontSize: 12
    }}>
      {t('WHO WE SERVE', 'A QUIÉNES NOS DIRIGIMOS')}
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 3vw, 40px)',
      marginBottom: 15
    }}>
      {t(
        'One Platform. Different Needs.',
        'Una plataforma. Diferentes necesidades.'
      )}
    </h2>

    <p style={{
      color: '#53657a',
      fontSize: 17,
      lineHeight: 1.7,
      maxWidth: 800,
      marginBottom: 35
    }}>
      {t(
        'OPERDAT combines training tools and weight and balance management solutions for different sectors of the aviation industry.',
        'OPERDAT combina herramientas de formación y gestión de peso y balance para distintos entornos de la actividad aeronáutica.'
      )}
    </p>

    <div style={{
      display: 'grid',
      gridTemplateColumns:
        'repeat(auto-fit, minmax(260px, 1fr))',
      gap: 22
    }}>
      {[
        {
          title: t(
            'Aviation Schools and Training Centers',
            'Escuelas y centros de instrucción'
          ),
          subtitle: 'OPERDAT TRAINING',
          benefits: [
            t(
              'Practice with aircraft configurations.',
              'Prácticas con configuraciones de aeronaves.'
            ),
            t(
              'Passenger and cargo weight and balance exercises.',
              'Ejercicios de peso y balance de pasajeros y carga.'
            ),
            t(
              'Visualization of aircraft limits and center of gravity.',
              'Visualización de límites y centro de gravedad.'
            ),
            t(
              'Training with digital tools.',
              'Formación con herramientas digitales.'
            )
          ]
        },
        {
          title: t(
            'Aircraft Operators and Aviation Companies',
            'Operadores y empresas aeronáuticas'
          ),
          subtitle: 'OPERDAT OPERATIONS',
          benefits: [
            t(
              'Configuration based on aircraft-specific technical data.',
              'Configuración según datos técnicos de cada aeronave.'
            ),
            t(
              'Weight and balance calculation and verification.',
              'Cálculo y verificación de peso y balance.'
            ),
            t(
              'PDF documentation generation.',
              'Generación de documentación en PDF.'
            ),
            t(
              'Support for process standardization.',
              'Apoyo a la estandarización de procesos.'
            )
          ]
        },
        {
          title: t(
            'Pilots and Flight Dispatchers',
            'Pilotos y despachantes'
          ),
          subtitle: 'FLIGHT OPERATIONS',
          benefits: [
            t(
              'Access to aircraft technical data.',
              'Consulta de datos de aeronaves.'
            ),
            t(
              'Load preparation and analysis.',
              'Preparación y análisis de cargas.'
            ),
            t(
              'Integrated access to METAR and TAF.',
              'Acceso integrado a METAR y TAF.'
            ),
            t(
              'Web-based training and reference tools.',
              'Práctica y consulta desde un entorno web.'
            )
          ]
        }
      ].map(client => (
        <article key={client.subtitle} style={{
          background: '#f2f6fb',
          border: '1px solid #dbe5f1',
          borderRadius: 16,
          padding: 28
        }}>
          <p style={{
            color: '#1769e8',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.5
          }}>
            {client.subtitle}
          </p>

          <h3 style={{
            fontSize: 22,
            lineHeight: 1.3,
            minHeight: 58
          }}>
            {client.title}
          </h3>

          <ul style={{
            paddingLeft: 20,
            color: '#53657a',
            lineHeight: 1.9
          }}>
            {client.benefits.map((benefit, index) => (
              <li key={index}>{benefit}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>

    <p style={{
      marginTop: 25,
      color: '#65758a',
      fontSize: 13,
      lineHeight: 1.6
    }}>
      {t(
        'Operational use requires configuration and validation in accordance with approved documentation and the applicable procedures of each aircraft operator.',
        'La utilización operacional requiere configuración y validación conforme a la documentación aprobada y los procedimientos aplicables de cada operador.'
      )}
    </p>
  </div>
</section>


<section id="funcionamiento" style={{
  padding: '75px 6%',
  background: '#eaf0f7',
  color: '#15253a',
  textAlign: 'center',
  scrollMarginTop: 80
}}>
  <div style={{
    maxWidth: 1150,
    margin: '0 auto',
    textAlign: 'center'
  }}>
    <p style={{
      color: '#1769e8',
      fontWeight: 700,
      letterSpacing: 2,
      fontSize: 12
    }}>
      {t('HOW IT WORKS', 'CÓMO FUNCIONA')}
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 3vw, 40px)',
      marginBottom: 15
    }}>
      {t(
        'From Aircraft Data to Flight Documentation',
        'De los datos de la aeronave a la documentación de vuelo'
      )}
    </h2>

    <p style={{
      fontSize: 17,
      lineHeight: 1.7,
      maxWidth: 750,
      color: '#53657a',
      margin: '0 auto 40px'
    }}>
      {t(
        'OPERDAT organizes the weight and balance process in a digital environment, simplifying the preparation, verification and documentation of each operation.',
        'OPERDAT organiza el proceso de peso y balance en un entorno digital, facilitando la preparación, verificación y documentación de cada operación.'
      )}
    </p>

    <div style={{
      display: 'grid',
      gridTemplateColumns:
        'repeat(auto-fit, minmax(220px, 1fr))',
      gap: 20
    }}>
      {[
        {
          number: '01',
          title: t(
            'Select Aircraft',
            'Seleccionar aeronave'
          ),
          text: t(
            'Access aircraft technical data and operating limits associated with the selected registration.',
            'Accedé a los datos técnicos y límites correspondientes a la matrícula seleccionada.'
          )
        },
        {
          number: '02',
          title: t(
            'Enter Load Data',
            'Ingresar la carga'
          ),
          text: t(
            'Enter passengers, baggage, cargo and fuel according to the aircraft configuration.',
            'Registrá pasajeros, equipaje, carga y combustible según la configuración de la aeronave.'
          )
        },
        {
          number: '03',
          title: t(
            'Verify Results',
            'Verificar resultados'
          ),
          text: t(
            'Review calculated weights, center of gravity and limit exceedance alerts.',
            'Consultá los pesos calculados, el centro de gravedad y las alertas de límites.'
          )
        },
        {
          number: '04',
          title: t(
            'Generate Documentation',
            'Generar documentación'
          ),
          text: t(
            'Generate a PDF loadsheet containing the weight and balance results.',
            'Obtené una loadsheet PDF con los resultados de peso y balance.'
          )
        },
        {
          number: '05',
          title: 'Flight Planning Simulator',
          text: t(
            'In OPERDAT Training, practice flight planning with the Boeing 737-800: routes, winds, flight times, fuel, alternate airports and reserves. Generate a simulated Operational Flight Plan (OFP) to analyze the results.',
            'En OPERDAT Training, practicá planificación de vuelos con el Boeing 737-800: rutas, viento, tiempos, combustible, alternados y reservas. Generá un OFP simulado para analizar los resultados.'
          )
        },
        {
          number: '06',
          title: 'Takeoff Performance Simulator',
          text: t(
            'In OPERDAT Training, practice takeoff performance calculations with the Boeing 737-800W. Evaluate FIELD LIMIT under DRY/WET runway conditions, CLIMB LIMIT and OBSTACLE LIMIT, considering different FLAPS configurations and takeoff conditions.',
            'En OPERDAT Training, practicá cálculos de performance de despegue con el Boeing 737-800W. Evaluá FIELD LIMIT en condiciones DRY/WET, CLIMB LIMIT y OBSTACLE LIMIT, considerando distintas configuraciones de FLAPS y condiciones de despegue.'
          )
        }
      ].map(step => (
        <article key={step.number} style={{
          background: '#ffffff',
          padding: 26,
          borderRadius: 14,
          boxShadow: '0 6px 20px rgba(0,0,0,0.05)'
        }}>
          <div style={{
            color: '#1769e8',
            fontSize: 30,
            fontWeight: 800,
            marginBottom: 18
          }}>
            {step.number}
          </div>

          <h3 style={{
            fontSize: 19,
            marginBottom: 12
          }}>
            {step.title}
          </h3>

          <p style={{
            color: '#53657a',
            lineHeight: 1.7,
            fontSize: 14
          }}>
            {step.text}
          </p>
        </article>
      ))}
    </div>
  </div>
</section>


<section id="meteorologia" style={{
  padding: '70px 6%',
  background: '#102c4d',
  color: '#ffffff'
}}>
  <div style={{
    maxWidth: 1100,
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 40,
    alignItems: 'center'
  }}>
    <div>
      <p style={{
        color: '#7bb8ff',
        fontWeight: 700,
        letterSpacing: 2,
        fontSize: 12
      }}>
        {t(
          'INTEGRATED WEATHER CENTER',
          'CENTRO METEOROLÓGICO INTEGRADO'
        )}
      </p>

      <h2 style={{
        fontSize: 'clamp(28px, 3vw, 40px)',
        lineHeight: 1.2
      }}>
        {t(
          'Integrated Aviation Weather in OPERDAT',
          'Meteorología aeronáutica integrada en OPERDAT'
        )}
      </h2>

      <p style={{
        fontSize: 17,
        lineHeight: 1.8,
        color: '#d1dfef'
      }}>
        {t(
          'Access up-to-date aviation weather information for aerodromes worldwide, directly from the OPERDAT platform.',
          'Consultá información meteorológica actualizada de aeródromos de todo el mundo, directamente desde la plataforma.'
        )}
      </p>

      <p style={{
        fontSize: 16,
        lineHeight: 1.8,
        color: '#d1dfef'
      }}>
        {t(
          'Review METAR reports and TAF forecasts without leaving your workspace or accessing external websites.',
          'Accedé a reportes METAR y pronósticos TAF sin abandonar tu entorno de trabajo ni recurrir a sitios externos.'
        )}
      </p>
    </div>

    <div style={{
      background: '#193c63',
      border: '1px solid #35628d',
      borderRadius: 16,
      padding: 30
    }}>
      <div style={{
        color: '#82bcff',
        fontSize: 13,
        fontWeight: 700,
        marginBottom: 20
      }}>
        WEATHER CENTER
      </div>

      <div style={{
        display: 'flex',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 22
      }}>
        {['METAR', 'TAF', 'ICAO'].map(item => (
          <span key={item} style={{
            padding: '9px 16px',
            background: '#285782',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13
          }}>
            {item}
          </span>
        ))}
      </div>

      <h3 style={{ fontSize: 21 }}>
        {t(
          'Everything in One Place',
          'Todo en un mismo lugar'
        )}
      </h3>

      <p style={{
        color: '#c5d9ec',
        lineHeight: 1.8,
        marginBottom: 0
      }}>
        {t(
          'Flight planning, weight and balance, documentation and aviation weather information in a single digital platform.',
          'Preparación de vuelos, peso y balance, documentación y consulta meteorológica en una única plataforma digital.'
        )}
      </p>
    </div>
  </div>
</section>



<section id="plataforma" style={{
  padding: '80px 6%',
  background: '#f4f7fb',
  color: '#15253a'
}}>
  <div style={{
    maxWidth: 1200,
    margin: '0 auto',
    textAlign: 'center'
  }}>
    <p style={{
      color: '#1769e8',
      fontWeight: 700,
      letterSpacing: 2,
      fontSize: 12
    }}>
      {t('EXPLORE THE PLATFORM', 'EXPLORÁ LA PLATAFORMA')}
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 3vw, 42px)',
      marginBottom: 15
    }}>
      {t(
        'Discover OPERDAT from the Inside',
        'Conocé OPERDAT por dentro'
      )}
    </h2>

    <p style={{
      color: '#53657a',
      fontSize: 17,
      lineHeight: 1.8,
      maxWidth: 800,
      margin: '0 auto 45px'
    }}>
      {t(
        'Explore the tools integrated into our platform, from weight and balance calculations to cargo management and aviation weather information.',
        'Explorá las herramientas que integran nuestra plataforma. Desde el cálculo de peso y balance hasta la gestión de carga y la consulta meteorológica.'
      )}
    </p>

    {[
      {
        title: 'Passenger Weight & Balance',
        subtitle: 'PASSENGER OPERATIONS',
        description: t(
          'Manage passengers, cargo and fuel. Calculate aircraft weights, indices and center of gravity, with visualization of operating limits.',
          'Gestión de pasajeros, carga y combustible. Cálculo de pesos, índices y centro de gravedad, con visualización de límites operacionales.'
        ),
        image: passengerImage
      },
      {
        title: 'Freighter Loadsheet',
        subtitle: 'CARGO OPERATIONS',
        description: t(
          'Distribute cargo across designated loading positions, verify position-specific limits and calculate weight and balance for freighter aircraft.',
          'Distribución de carga en posiciones específicas, control de límites por posición y cálculo de peso y balance para aeronaves cargueras.'
        ),
        image: freighterImage
      },
      {
        title: 'Weather Center',
        subtitle: 'AVIATION WEATHER',
        description: t(
          'Access METAR reports and TAF forecasts for multiple aerodromes directly from the platform, without using external websites.',
          'Consulta de METAR y TAF de múltiples aeródromos desde la misma plataforma, sin necesidad de utilizar sitios externos.'
        ),
        image: weatherImage
      },
      {
        title: 'Flight Planning Simulator',
        subtitle: 'OPERDAT TRAINING',
        description: t(
          'Boeing 737-800 flight planning simulation. Calculate distances, winds, flight times, fuel requirements, alternate airports and reserves, and generate Operational Flight Plans (OFPs) for training.',
          'Simulación de planificación de vuelo con Boeing 737-800. Cálculo de distancias, viento, tiempos, combustible, alternados y reservas, con generación de OFP para entrenamiento.'
        ),
        image: flightPlanningImage
      }
    ].map((module, index) => (
      <article key={module.title} style={{
        background: '#ffffff',
        borderRadius: 18,
        overflow: 'hidden',
        marginBottom: 30,
        border: '1px solid #dce6f2',
        boxShadow: '0 8px 28px rgba(15,35,65,0.06)'
      }}>
        <div style={{
          padding: '30px 32px 20px'
        }}>
          <p style={{
            color: '#1769e8',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.5,
            marginBottom: 8
          }}>
            {String(index + 1).padStart(2, '0')}
            {' · '}
            {module.subtitle}
          </p>

          <h3 style={{
            fontSize: 25,
            margin: '0 0 12px'
          }}>
            {module.title}
          </h3>

          <p style={{
            color: '#53657a',
            lineHeight: 1.8,
            fontSize: 16,
            maxWidth: 850,
            margin: '0 auto',
            textAlign: 'center'
          }}>
            {module.description}
          </p>
        </div>

        <div style={{
          padding: '0 20px 25px'
        }}>
          <img
            src={module.image}
            alt={t(
              `OPERDAT platform screenshot - ${module.title}`,
              `Captura real de OPERDAT - ${module.title}`
            )}
            loading="lazy"
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              borderRadius: 12,
              border: '1px solid #263c59',
              background: '#07182d'
            }}
          />
        </div>
      </article>
    ))}
  </div>
</section>


      
<section id="nosotros" style={{
  padding: '85px 6%',
  background: '#081a30',
  color: '#ffffff'
}}>
  <div style={{
    maxWidth: 1100,
    margin: '0 auto',
    textAlign: 'center'
  }}>
    <p style={{
      color: '#75b4ff',
      fontWeight: 700,
      letterSpacing: 2,
      fontSize: 12
    }}>
      {t('ABOUT US', 'SOBRE NOSOTROS')}
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 3vw, 42px)',
      marginBottom: 24
    }}>
      {t(
        'Technology Developed from Aviation Experience',
        'Tecnología desarrollada desde la experiencia aeronáutica'
      )}
    </h2>

    <p style={{
      color: '#c8d7e8',
      fontSize: 18,
      lineHeight: 1.9,
      maxWidth: 850,
      margin: '0 auto 22px'
    }}>
      {t(
        'OPERDAT is a platform developed by NG Entrenamiento Aeronáutico, an initiative specializing in aviation instruction, aircraft performance, weight and balance, and flight operations.',
        'OPERDAT es una plataforma desarrollada por NG Entrenamiento Aeronáutico, una iniciativa especializada en instrucción, performance, peso y balance y operaciones de vuelo.'
      )}
    </p>

    <p style={{
      color: '#c8d7e8',
      fontSize: 17,
      lineHeight: 1.9,
      maxWidth: 850,
      margin: '0 auto 22px'
    }}>
      {t(
        'Our goal is to bring digital tools to aviation training and operational management by combining technical knowledge, operational experience and technological development.',
        'Nuestro objetivo es acercar herramientas digitales a la formación y a la gestión aeronáutica, combinando conocimientos técnicos, experiencia operacional y desarrollo tecnológico.'
      )}
    </p>

    <p style={{
      color: '#75b4ff',
      fontSize: 19,
      fontWeight: 700,
      marginTop: 35
    }}>
      <span translate="no" className="notranslate">
        OPERDAT
      </span>
      {' — Flight Operations Platform'}
    </p>
  </div>
</section>


{/* CINETIC PLUS — EUROPEAN REPRESENTATION */}

<section
  id="european-representative"
  style={{
    padding: '85px 6%',
    background: 'linear-gradient(135deg, #071426, #102b4d)',
    color: '#ffffff',
    scrollMarginTop: 80,
    textAlign: 'center'
    
  }}
>
  <div
    style={{
      maxWidth: 1000,
      margin: '0 auto'
    }}
  >
    <p
      style={{
        color: '#83b5ff',
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: 2.5,
        marginBottom: 16
      }}
    >
      {t(
        'OFFICIAL EUROPEAN REPRESENTATION',
        'REPRESENTACIÓN OFICIAL EN EUROPA'
      )}
    </p>

    <h2
      style={{
        fontSize: 'clamp(28px, 3vw, 42px)',
        marginBottom: 16
      }}
    >
      {t(
        'OPERDAT in Europe',
        'OPERDAT en Europa'
      )}
    </h2>

    <p
      style={{
        color: '#c5d5e8',
        fontSize: 17,
        lineHeight: 1.8,
        maxWidth: 780,
        margin: '0 auto 35px'
      }}
    >
      {t(
        'Exclusive commercial representation across the European Union, the United Kingdom and Switzerland.',
        'Representación comercial exclusiva en la Unión Europea, el Reino Unido y Suiza.'
      )}
    </p>

    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 35,
        padding: '35px',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 18
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: 12,
          padding: 18,
          width: 230,
          maxWidth: '100%'
        }}
      >
        <img
  src="/cinetic-plus-logo.png"
  alt="Cinetic Plus"
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            objectFit: 'contain'
          }}
        />
      </div>

      <div
        style={{
          flex: '1 1 300px',
          maxWidth: 550,
          textAlign: 'left'
        }}
      >
        <h3
          style={{
            fontSize: 26,
            margin: '0 0 14px'
          }}
        >
          CINETIC PLUS
        </h3>

        <p
          style={{
            color: '#d0deed',
            fontSize: 16,
            lineHeight: 1.8,
            margin: 0
          }}
        >
          {t(
            'Cinetic Plus is the exclusive commercial representative of OPERDAT in the 27 member states of the European Union, the United Kingdom and Switzerland, supporting aviation schools, training centers and airlines interested in our flight operations training platform.',
            'Cinetic Plus es el representante comercial exclusivo de OPERDAT en los 27 países miembros de la Unión Europea, el Reino Unido y Suiza, brindando atención comercial a escuelas de aviación, centros de instrucción y aerolíneas interesadas en nuestra plataforma de entrenamiento en operaciones de vuelo.'
          )}
        </p>
        <a
  href="https://cineticplus.com/"
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: 'inline-block',
    marginTop: 24,
    padding: '13px 25px',
    background: '#1769e8',
    color: '#ffffff',
    textDecoration: 'none',
    borderRadius: 9,
    fontSize: 15,
    fontWeight: 700
  }}
>
  {t(
    'Visit Cinetic Plus Website →',
    'Visitar la web de Cinetic Plus →'
  )}
</a>
      </div>
    </div>
  </div>
</section>

{/* OPERDAT - YOUTUBE TUTORIALS */}
<section id="tutoriales" style={{
  padding: '85px 6%',
  background: '#071629',
  color: '#ffffff',
  textAlign: 'center'
}}>
  <div style={{
    maxWidth: 1050,
    margin: '0 auto'
  }}>

    <p style={{
      color: '#8db8f8',
      fontWeight: 700,
      letterSpacing: 2,
      fontSize: 12
    }}>
      {t('VIDEO TUTORIALS', 'VIDEOS TUTORIALES')}
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 3vw, 42px)',
      marginBottom: 20
    }}>
      {t(
        'Learn How to Use OPERDAT',
        'Aprendé a utilizar OPERDAT'
      )}
    </h2>

    <p style={{
      color: '#c6d5e8',
      fontSize: 17,
      lineHeight: 1.8,
      maxWidth: 750,
      margin: '0 auto 35px'
    }}>
      {t(
        'Explore our video tutorials and discover how to use the different tools available in OPERDAT for flight operations training.',
        'Explorá nuestros videos explicativos y descubrí cómo utilizar las diferentes herramientas de OPERDAT para el entrenamiento en operaciones de vuelo.'
      )}
    </p>

    <a
      href="https://www.youtube.com/channel/UCeW0P7qzu0bVJLbgS4f4dsA"
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: '16px 30px',
        background: '#e62117',
        color: '#ffffff',
        textDecoration: 'none',
        borderRadius: 10,
        fontSize: 16,
        fontWeight: 700,
        transition: 'transform 0.2s ease'
      }}
    >
      <span style={{ fontSize: 22 }}>▶</span>
      {t(
        'Watch Tutorials on YouTube',
        'Ver tutoriales en YouTube'
      )}
    </a>

  </div>
</section>


<section id="contacto" style={{
  padding: '85px 6%',
  background: 'linear-gradient(135deg, #1051a5, #071e3b)',
  color: '#ffffff',
  textAlign: 'center'
}}>
  <div style={{
    maxWidth: 850,
    margin: '0 auto'
  }}>
    <p style={{
      color: '#b7d5ff',
      fontWeight: 700,
      letterSpacing: 2,
      fontSize: 12
    }}>
      {t('GET IN TOUCH', 'CONTACTO')}
    </p>

    <h2 style={{
      fontSize: 'clamp(28px, 3vw, 42px)',
      marginBottom: 20
    }}>
      {t(
        'Discover How OPERDAT Can Support Your Organization',
        'Descubrí cómo OPERDAT puede integrarse a tu organización'
      )}
    </h2>

    <p style={{
      color: '#d9e8fa',
      fontSize: 18,
      lineHeight: 1.8,
      marginBottom: 35
    }}>
      {t(
        'If you represent an aviation school, a training center or an aviation company, contact us to explore the platform features and request a demonstration.',
        'Si representás una escuela de aviación, un centro de instrucción o una empresa aeronáutica, contactanos para conocer las funcionalidades de la plataforma y solicitar una demostración.'
      )}
    </p>

    <div style={{
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: 16
    }}>
      <a
        href={`https://wa.me/5492236000305?text=${encodeURIComponent(
          t(
            'Hello, I am interested in OPERDAT and would like to request a demonstration of the platform.',
            'Hola, me interesa conocer OPERDAT y quisiera solicitar una demostración de la plataforma.'
          )
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          background: '#ffffff',
          color: '#0a3772',
          padding: '15px 26px',
          borderRadius: 9,
          textDecoration: 'none',
          fontWeight: 700,
          display: 'inline-block'
        }}
      >
        {t(
          'Request a Demonstration',
          'Solicitar demostración'
        )}
      </a>

      <a
        href={`https://wa.me/5492236000305?text=${encodeURIComponent(
          t(
            'Hello, I would like to learn more about OPERDAT.',
            'Hola, quisiera conocer más sobre OPERDAT.'
          )
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          background: 'transparent',
          color: '#ffffff',
          padding: '15px 26px',
          borderRadius: 9,
          textDecoration: 'none',
          fontWeight: 700,
          border: '1px solid #a5c8f3',
          display: 'inline-block'
        }}
      >
        {t(
          'Contact Us via WhatsApp',
          'Contactar por WhatsApp'
        )}
      </a>
    </div>

    <p style={{
      color: '#b9cce4',
      fontSize: 14,
      marginTop: 30
    }}>
      info@operdat.com
    </p>
  </div>
</section>

<footer style={{
  padding: '25px 6%',
  borderTop: '1px solid #263a53',
  background: '#071629',
  color: '#a8bbd2',
  textAlign: 'center',
  fontSize: 13
}}>
  OPERDAT — {t(
    'Developed by NG Entrenamiento Aeronáutico',
    'Desarrollado por NG Entrenamiento Aeronáutico'
  )}
  <p>info@operdat.com</p>
</footer>

</main>
)

}
