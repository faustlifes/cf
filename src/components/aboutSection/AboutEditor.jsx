import { Component } from 'react'
import PropTypes from 'prop-types'
import api, { SESSION_EXPIRED_MESSAGE } from '../../utils/api'
import ModernEditor from '../common/ModernEditor.jsx'

const TITLES = {
  historyHtml: 'Edit Our History',
  biography: 'Edit Our Biography',
  skills: 'Edit Our Skills',
}

class AboutEditor extends Component {
  constructor(props) {
    super(props)
    this.state = {
      formData: { ...props.initialData },
      isSaving: false,
      error: null,
    }
  }

  handleHtmlChange = (field, value) => {
    this.setState((prev) => ({ formData: { ...prev.formData, [field]: value } }))
  }

  handleSkillChange = (index, field, value) => {
    this.setState((prev) => {
      const skills = [...(prev.formData.skills || [])]
      skills[index] = { ...skills[index], [field]: value }
      return { formData: { ...prev.formData, skills } }
    })
  }

  addSkill = () => {
    this.setState((prev) => ({
      formData: {
        ...prev.formData,
        skills: [...(prev.formData.skills || []), { text: '', width: '50%', backgroundColor: '#18cfab' }],
      },
    }))
  }

  removeSkill = (index) => {
    this.setState((prev) => {
      const skills = [...(prev.formData.skills || [])]
      skills.splice(index, 1)
      return { formData: { ...prev.formData, skills } }
    })
  }

  handleSave = async (e) => {
    if (e) e.preventDefault()
    this.setState({ isSaving: true, error: null })
    try {
      const response = await api.put(`/api/about/${this.state.formData.id}`, this.state.formData)
      if (this.props.onSaveSuccess) this.props.onSaveSuccess(response.data)
    } catch (err) {
      if (err.message === SESSION_EXPIRED_MESSAGE) return
      this.setState({ error: err.response?.data?.message || err.message || 'Failed to save changes.' })
    } finally {
      this.setState({ isSaving: false })
    }
  }

  renderHistoryFields() {
    return (
      <ModernEditor
        importContent={this.state.formData.historyHtml || ''}
        cbReceiver={(html) => this.handleHtmlChange('historyHtml', html)}
      />
    )
  }

  renderBiographyFields() {
    return (
      <ModernEditor
        importContent={this.state.formData.biography || ''}
        cbReceiver={(html) => this.handleHtmlChange('biography', html)}
      />
    )
  }

  renderSkillsFields() {
    const skills = this.state.formData.skills || []
    return (
      <div>
        {skills.map((skill, index) => (
          <div key={index} className='about-skill-row'>
            <div className='about-skill-row-header'>
              <strong>Skill {index + 1}</strong>
              <button type='button' className='btn modal-btn-cancel' onClick={() => this.removeSkill(index)}>
                Remove
              </button>
            </div>
            <div className='form-group'>
              <label>Label</label>
              <input
                type='text'
                className='modal-input'
                value={skill.text || ''}
                onChange={(e) => this.handleSkillChange(index, 'text', e.target.value)}
              />
            </div>
            <div className='form-group'>
              <label>Width (e.g. 80%)</label>
              <input
                type='text'
                className='modal-input'
                value={skill.width || ''}
                onChange={(e) => this.handleSkillChange(index, 'width', e.target.value)}
              />
            </div>
            <div className='form-group'>
              <label>Color</label>
              <input
                type='color'
                className='modal-input about-color-input'
                value={skill.backgroundColor || '#18cfab'}
                onChange={(e) => this.handleSkillChange(index, 'backgroundColor', e.target.value)}
              />
            </div>
          </div>
        ))}
        <button type='button' className='btn modal-btn' onClick={this.addSkill} style={{ marginTop: '8px' }}>
          <i className='fa fa-plus' /> Add Skill
        </button>
      </div>
    )
  }

  render() {
    const { activeField, onClose } = this.props
    const { isSaving, error } = this.state

    return (
      <div className='base-editor'>
        <h3>{TITLES[activeField] || 'Edit About'}</h3>
        {error && <div style={{ color: '#ff6b6b', marginBottom: '15px' }}>{error}</div>}
        <form onSubmit={this.handleSave}>
          {activeField === 'historyHtml' && this.renderHistoryFields()}
          {activeField === 'biography' && this.renderBiographyFields()}
          {activeField === 'skills' && this.renderSkillsFields()}
          <div className='modal-actions'>
            <button type='submit' className='btn modal-btn' disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type='button' className='btn modal-btn-cancel' onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    )
  }
}

AboutEditor.propTypes = {
  initialData: PropTypes.object.isRequired,
  activeField: PropTypes.string.isRequired,
  onSaveSuccess: PropTypes.func,
  onClose: PropTypes.func,
}

export default AboutEditor
