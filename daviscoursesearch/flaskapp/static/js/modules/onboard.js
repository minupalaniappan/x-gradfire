import {Programs} from 'api'
import Autocomplete from 'autocomplete';

const InstructorVerification = React.createClass({
    render: function() {
        return (<div>Help us identify you
                <ul>
                    <li>See your teaching history</li>
                    <li>Contribute to your classes' instructor notes and help students prepare</li>
                    <li>Read and answer questions about your classes</li>
                    <li>Endorse student answers</li>
                </ul>
                </div>
                // Autocomplete
                );
    }
});

function tokenize(text) {
    const nonAlphaNum = text.replace(/[^0-9a-z \t\r\n\f]/gi, '');

    return nonAlphaNum.toLowerCase().split(/\s+/)
}

function matchingDegreeTracks(query, programs) {
    // Fetch and cache degree tracks from API onload
    // Filter & sort to matches relevant to query (tokenize, strip special chars, check for start/match wordwise)
    // Handle case where degree tracks not loaded? Cancel/retry?
    const queryTokens = tokenize(query);
    const rankedPrograms = programs.map((program) => {
        const programTokens = tokenize(program.long_name);
        const wordMatches = queryTokens.filter((queryToken) => {
            programTokens.indexOf(queryToken) !== -1
        });
        const partialWordMatches = queryTokens.filter((queryToken) => {
            const isNotWordMatch = programTokens.indexOf(queryToken) == -1
            const isPartialWordMatch = programTokens.some((programToken) => {
                return programToken.indexOf(queryToken) == 0
            });
            return isNotWordMatch && isPartialWordMatch
        });

        return {program: program,
                ranking: 5 * wordMatches.length + Math.ceil(partialWordMatches.length / 2)}
    });
    return (rankedPrograms.filter(p => p['ranking'] > 0)
            .sort((p1, p2) => p1['ranking'] - p2['ranking']))
            .map(programAndRanking => programAndRanking['program'])
            .slice(0, 5);
}

const ProgramSelect = React.createClass({
  getInitialState: function() {
    return {programs: []}
  },
  addProgram: function(program) {
    if(this.state.programs.map(p => p['id']).indexOf(program['id']) != -1) {
      return;
    }
    this.setState({programs: this.state.programs.concat([program])});
  },
  removeProgram: function(program_id) {
    console.log(program_id)
    this.setState({programs: this.state.programs.filter(p => p['id'] != program_id)})
  },
  render: function() {
    const programComponents = this.state.programs.map((program) => {
      return <Program key={program['id']}
                      onRemove={this.removeProgram.bind(this, program['id'])}
                      program_id={program['id']}
                      {...program} />;
    });
    return (
      <div>
        <AutocompletePrograms onSelect={this.addProgram} />
        {programComponents}
      </div>
    );
  }
});

const Program = React.createClass({
  propTypes: {
    onRemove: React.PropTypes.func.isRequired,
    program_id: React.PropTypes.number,
    name: React.PropTypes.string,
    variant: React.PropTypes.string,
    type: React.PropTypes.string,
    long_name: React.PropTypes.string
  },
  render: function() {
    return (
      <div>
        {this.props.long_name}
        <input type="hidden" name="programs" value={this.props.program_id} />
        <p onClick={this.props.onRemove}>Remove</p>
      </div>
    );
  }
});
const AutocompletePrograms = React.createClass({
    propTypes: {
      onSelect: React.PropTypes.func.isRequired
    },
    getInitialState: function () {
      return ({
        query: '',
        results: [],
        loading: false,
      });
    },
    render:  function() {
        var queryInputContainer  = (
        <div className="foundation-form padding-1" id="autocompleteProgram">
          <Autocomplete
            inputProps={{name: "q", id: "query_input_large", className: "", placeholder: "Psychology, B.S."}}
            ref="autocomplete"
            value={this.state.query}
            resize={this.state.resize}
            items={this.state.results}
            getItemValue={(item) => item.name}
            onSelect={(value, item) => {
              this.props.onSelect(item);
              this.setState({query: ''});
            }}
            onChange={(event, value) => {
              event.persist();
              this.setState({ query: event.target.value })
              this.setState({ value, loading: true })
              Programs.programsForUniversity((programs) => {
                const tracks = matchingDegreeTracks(event.target.value, programs)
                this.setState({results: tracks, loading: false})
              });
            }}
            renderItem={(item, isHighlighted, index) => (
              <div style={{display: "block", backgroundColor: (!index || !(index%2)) ? "#FAFAFA" : "white",
                                                 borderTop: (!index || !(index%2)) ? "1px solid #EBEBEB" : "none",
                                                 borderBottom: (!index || !(index%2)) ? "1px solid #EBEBEB" : "none"}} className="padding-1">
                <div
                  key={item.id}
                  className="autocomplete-item padding-1 column-12 wrapper-12"
                  style={{display: "block"}}
                  >
                    <a href="#">
                      <div>
                        <span>{item.long_name}</span>
                      </div>
                    </a>
                  </div>
              </div>
            )}
          />
        </div>);

        return (<div>{queryInputContainer}</div>);
    }
});
const DegreeTrackSelect = React.createClass({
    propTypes: {
        degreeTracks: React.PropTypes.arrayOf(React.PropTypes.object)
    },
    render: function() {

    }
});
const TranscriptUpload = React.createClass({
    render: function() {
        return (<div id="transcript-upload" >
            <div>
            What are you studying?
            <ProgramSelect />
            </div>
            <div>
              <p>Upload your transcript</p>
              <div>
                <h3>1. <a target="_blank" href="https://students.ucdavis.edu/student/courses.aspx?sv=true">Visit Oasis</a></h3>
              </div>
              <div>
                <h3>2. Login, and copy the whole page.</h3>
              </div>
              <div>
                <h3>3. Paste your transcript into the input box below.</h3>
              </div>
            </div>
            <div className = "upload_privacy"></div>
          <div>
              <textarea id = "transcript_upload"
                        name="transcript"
                        defaultValue="Paste transcript here"
                        onClick={() => {this.focus();this.select();}} />
              <input type="submit" value = "Finish"/>
          </div>
        </div>);
    }
});

const UserRoleChoices = React.createClass({
    propTypes: {
        userRoles: React.PropTypes.arrayOf(React.PropTypes.object)
    },
    render: function() {
        const choices = userRoles.map((role) => {
            return <UserRoleChoice key={role.role} {...role} />
        });
        return (<div>{choices}</div>);
    }
});

const UserRoleChoice = React.createClass({
    propTypes: {
        role: React.PropTypes.string,
        rolePretty: React.PropTypes.string,
        onclick: React.PropTypes.func
    },
    render: function() {
        return <div
             className="user-role-choice"
             data-role={this.props.role}
             onClick={this.props.onclick}>{this.props.rolePretty}</div>
    }
});

const transcriptUpload = <TranscriptUpload />
const showTranscriptUpload = () => {
    ReactDOM.render(transcriptUpload, document.getElementById('user-role-detail'))
};

const instructorVerification = <InstructorVerification />
const showInstructorVerification = () => {
    ReactDOM.render(instructorVerification, document.getElementById('user-role-detail'))
};

const userRoles = [
    {'role': 'student',
     'rolePretty': 'Student',
     'onclick': showTranscriptUpload
    },
    {'role': 'instructor',
     'rolePretty': 'Instructor',
     'onclick': showInstructorVerification
    }
];

export function _init() {
    ReactDOM.render(<UserRoleChoices userRoles={userRoles} />, document.getElementById('user-role-choices'));
}