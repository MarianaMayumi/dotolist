
const API_BASE = "https://fewd-todolist-api.onrender.com";
const USER_ID = "YOUR_USER_ID_HERE"; // ⬅️ replace with your actual ID

const checkStatus = (response) => {
  if (response.ok) {
    return response;
  }
  throw new Error("Request was either a 404 or 500");
};

const json = (response) => response.json();

class Task extends React.Component {
  render() {
    const { task, onDelete, onComplete } = this.props;
    const { id, content, completed } = task;

    return (
      <div className="row mb-1 align-items-center">
        <p
          className={"col mb-0 " + (completed ? "text-muted text-decoration-line-through" : "")}
          style={completed ? { textDecoration: "line-through" } : {}}
        >
          {content}
        </p>
        <div className="col-auto">
          <button
            className="btn btn-sm btn-outline-danger mr-2"
            onClick={() => onDelete(id)}
          >
            Delete
          </button>
          <input
            className="form-check-input mt-0"
            type="checkbox"
            onChange={() => onComplete(id, completed)}
            checked={completed}
          />
        </div>
      </div>
    );
  }
}

class ToDoList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      new_task: "",
      tasks: [],
      filter: "all",
      error: ""
    };

    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.fetchTasks = this.fetchTasks.bind(this);
    this.deleteTask = this.deleteTask.bind(this);
    this.toggleComplete = this.toggleComplete.bind(this);
    this.toggleFilter = this.toggleFilter.bind(this);
  }

  componentDidMount() {
    this.fetchTasks();
  }

  fetchTasks() {
    fetch(`${API_BASE}/tasks?api_key=${USER_ID}`)
      .then(checkStatus)
      .then(json)
      .then((response) => {
        this.setState({ tasks: response.tasks, error: "" });
      })
      .catch((error) => {
        console.error(error.message);
        this.setState({ error: error.message });
      });
  }

  handleChange(event) {
    this.setState({ new_task: event.target.value });
  }

  handleSubmit(event) {
    event.preventDefault();
    let { new_task } = this.state;
    new_task = new_task.trim();
    if (!new_task) return;

    fetch(`${API_BASE}/tasks?api_key=${USER_ID}`, {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        task: { content: new_task }
      })
    })
      .then(checkStatus)
      .then(json)
      .then(() => {
        this.setState({ new_task: "" });
        this.fetchTasks();
      })
      .catch((error) => {
        console.log(error);
        this.setState({ error: error.message });
      });
  }

  deleteTask(id) {
    if (!id) return;

    fetch(`${API_BASE}/tasks/${id}?api_key=${USER_ID}`, {
      method: "DELETE",
      mode: "cors"
    })
      .then(checkStatus)
      .then(json)
      .then(() => {
        this.fetchTasks();
      })
      .catch((error) => {
        console.log(error);
        this.setState({ error: error.message });
      });
  }

  toggleComplete(id, completed) {
    if (!id) return;
    const newState = completed ? "active" : "complete";

    fetch(`${API_BASE}/tasks/${id}/mark_${newState}?api_key=${USER_ID}`, {
      method: "PUT",
      mode: "cors"
    })
      .then(checkStatus)
      .then(json)
      .then(() => {
        this.fetchTasks();
      })
      .catch((error) => {
        console.log(error);
        this.setState({ error: error.message });
      });
  }

  toggleFilter(e) {
    this.setState({ filter: e.target.name });
  }

  render() {
    const { new_task, tasks, filter, error } = this.state;

    const filteredTasks = tasks.filter((task) => {
      if (filter === "all") return true;
      if (filter === "active") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    });

    return (
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-8 mx-auto">
            <h2 className="mb-3">To Do List</h2>

            {error && (
              <div className="alert alert-danger py-2">
                {error}
              </div>
            )}

            {tasks.length > 0 ? (
              filteredTasks.map((task) => (
                <Task
                  key={task.id}
                  task={task}
                  onDelete={this.deleteTask}
                  onComplete={this.toggleComplete}
                />
              ))
            ) : (
              <p>no tasks here</p>
            )}

            <div className="mt-3 mb-3">
              <span className="mr-2">Show:</span>
              <label className="mr-3">
                <input
                  type="checkbox"
                  name="all"
                  checked={filter === "all"}
                  onChange={this.toggleFilter}
                  className="mr-1"
                />
                All
              </label>
              <label className="mr-3">
                <input
                  type="checkbox"
                  name="active"
                  checked={filter === "active"}
                  onChange={this.toggleFilter}
                  className="mr-1"
                />
                Active
              </label>
              <label>
                <input
                  type="checkbox"
                  name="completed"
                  checked={filter === "completed"}
                  onChange={this.toggleFilter}
                  className="mr-1"
                />
                Completed
              </label>
            </div>

            <form onSubmit={this.handleSubmit} className="form-inline my-4">
              <input
                type="text"
                className="form-control mr-sm-2 mb-2"
                placeholder="new task"
                value={new_task}
                onChange={this.handleChange}
              />
              <button type="submit" className="btn btn-primary mb-2">
                Submit
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

const container = document.getElementById("root");
const root = ReactDOM.createRoot(container);
root.render(<ToDoList />);
