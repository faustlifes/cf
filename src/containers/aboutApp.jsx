import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import SkillsBlock from '../components/aboutSection/skillsBlock.jsx'
import BiographyBlock from '../components/aboutSection/biographyBlock.jsx'
import HistoryBlock from '../components/aboutSection/historyBlock.jsx'
import AboutEditor from '../components/aboutSection/AboutEditor.jsx'
import { showView, showSkillsEnable, fetchAbouts } from '../actions/aboutActions'
import '../styles/news-management.css'

const FIELDS = ['historyHtml', 'biography', 'skills']

const AboutApp = () => {
  const dispatch = useDispatch()
  const currView = useSelector((state) => state.about.currView)
  const skillsShow = useSelector((state) => state.about.skillsShow)
  const aboutData = useSelector((state) => state.about.aboutData) || {}
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn)
  const [editField, setEditField] = useState(null)
  const [openMenu, setOpenMenu] = useState(null)

  const scrollHandler = () => {
    let top = document.querySelector('#about-block').getBoundingClientRect().top
    let bottom = document
      .querySelector('#about-block')
      .getBoundingClientRect().bottom
    let headerOffset = 100

    if (
      top <= document.documentElement.clientHeight &&
      bottom >= headerOffset
    ) {
      document.removeEventListener('scroll', scrollHandler)
      dispatch(showSkillsEnable())
    }
  }

  useEffect(() => {
    dispatch(fetchAbouts())
    document.addEventListener('scroll', scrollHandler)

    return () => {
      document.removeEventListener('scroll', scrollHandler)
    }
  }, [dispatch])

  let viewBlock = <SkillsBlock data={aboutData.skills} />

  switch (currView) {
    case 0:
      viewBlock = <HistoryBlock data={aboutData.historyHtml} />
      break
    case 1:
      viewBlock = <BiographyBlock data={aboutData.biography} />
      break
    case 2:
      viewBlock = <SkillsBlock show={skillsShow} data={aboutData.skills} />
      break
  }

  const links = ['Out history', 'Our biography', 'Our skills'].map(
    (item, index) => {
      const classes = `about-nav-item ${currView === index ? 'active' : ''}`

      return (
        <li
          key={index}
          className={classes}
          onClick={() => dispatch(showView(index))}
        >
          {item}
          {isLoggedIn && (
            <span style={{ position: 'relative', display: 'inline-block', verticalAlign: 'middle', marginLeft: '4px' }}>
              <button
                className='three-dots-btn'
                onClick={(e) => {
                  e.stopPropagation()
                  setOpenMenu(openMenu === index ? null : index)
                }}
              >
                &#8942;
              </button>
              {openMenu === index && (
                <div className='actions-dropdown'>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditField(FIELDS[index])
                      setOpenMenu(null)
                    }}
                  >
                    Edit
                  </button>
                </div>
              )}
            </span>
          )}
        </li>
      )
    }
  )

  return (
    <div id='about-block'>
      <ul className='about-nav'>{links}</ul>
      {viewBlock}

      {editField &&
        createPortal(
          <div className='modal-overlay' onMouseDown={() => setEditField(null)}>
            <div className='modal-content' onMouseDown={(e) => e.stopPropagation()}>
              <AboutEditor
                initialData={aboutData}
                activeField={editField}
                onSaveSuccess={(updated) => {
                  dispatch({ type: 'UPDATE_ABOUT_SUCCESS', payload: updated })
                  setEditField(null)
                }}
                onClose={() => setEditField(null)}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

export default AboutApp
